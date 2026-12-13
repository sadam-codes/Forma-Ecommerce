import { useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, MapPin, PackageCheck } from "lucide-react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { StoreLayout } from "../components/StoreLayout";
import { useAuth } from "../hooks/useAuth";
import { useCart } from "../hooks/useCart";
import { useToast } from "../hooks/useToast";
import { getErrorMessage } from "../api/axios";
import { formatPrice } from "../types/product";

export function CheckoutPage() {
  const { user } = useAuth();
  const { cart, checkout, loading, busy, error, refresh } = useCart();
  const [address, setAddress] = useState("");
  const [failure, setFailure] = useState("");
  const navigate = useNavigate();
  const notify = useToast();
  if (!user) return <Navigate to="/login" replace />;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setFailure("");
    try {
      const order = await checkout(address.trim());
      notify(
        "success",
        "Your order is placed",
        "Your everyday favorites are one step closer.",
      );
      navigate(`/orders/${order.id}`, { replace: true });
    } catch (error) {
      const message = getErrorMessage(error);
      setFailure(message);
      notify("error", "Order could not be placed", message);
    }
  }

  return (
    <StoreLayout>
      <Link
        to="/cart"
        className="inline-flex items-center gap-2 text-xs text-[#78886b]"
      >
        <ArrowLeft size={14} /> Back to your cart
      </Link>
      <p className="mt-10 text-[10px] tracking-[2px] text-muted">
        ONE LAST LITTLE DETAIL
      </p>
      <h1 className="mt-4 font-[Georgia] text-4xl sm:text-5xl">
        Make it <em className="text-accent">yours.</em>
      </h1>
      <p className="mt-4 text-sm text-[#858e79]">
        Tell us where your favorites should feel at home.
      </p>
      {loading ? (
        <p role="status" className="py-20 text-center">
          Preparing your order...
        </p>
      ) : error ? (
        <div
          role="alert"
          className="mt-8 rounded-md bg-[#f7eade] p-5 text-sm text-[#875e45]"
        >
          {error}{" "}
          <button className="underline" onClick={refresh}>
            Try again
          </button>
        </div>
      ) : !cart.items.length ? (
        <div className="py-16">
          <p>Your cart is empty.</p>
          <Link
            to="/products"
            className="mt-4 inline-block text-sm text-[#607451] underline"
          >
            Explore products
          </Link>
        </div>
      ) : (
        <div className="mt-9 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-16">
          <form
            onSubmit={(event) => void submit(event)}
            className="rounded-xl border border-[#e0e4d7] bg-surface p-5 sm:p-8"
          >
            <div className="flex items-center gap-3">
              <MapPin size={21} className="text-[#7a8c69]" />
              <h2 className="font-[Georgia] text-2xl">A place to call home.</h2>
            </div>
            <label
              htmlFor="shipping-address"
              className="mt-7 block text-sm font-medium"
            >
              Shipping address
            </label>
            <p
              id="address-help"
              className="mt-2 text-xs leading-6 text-[#8a947e]"
            >
              Include recipient name, street address, city, postal code and
              country.
            </p>
            <textarea
              id="shipping-address"
              aria-describedby="address-help"
              name="shippingAddress"
              autoComplete="street-address"
              required
              minLength={10}
              maxLength={1000}
              rows={6}
              value={address}
              disabled={busy}
              onChange={(event) => setAddress(event.target.value)}
              placeholder="Full name&#10;Street address, apartment or suite&#10;City, postal code&#10;Country"
              className="mt-3 w-full resize-y rounded-md border border-[#dbe1d1] bg-[#f9faf4] p-4 text-base leading-7 outline-none focus:border-[#7d946c] disabled:opacity-60"
            />
            {failure && (
              <p
                role="alert"
                className="mt-4 rounded-md bg-[#f7eade] p-3 text-sm leading-6 text-[#875e45]"
              >
                {failure}
              </p>
            )}
            {cart.items.some((item) => !item.available) && (
              <p role="alert" className="mt-4 text-sm text-[#98664d]">
                Some quantities are unavailable.{" "}
                <Link to="/cart" className="underline">
                  Update your cart
                </Link>{" "}
                before placing an order.
              </p>
            )}
            <button
              type="submit"
              disabled={
                busy ||
                Boolean(error) ||
                address.trim().length < 10 ||
                cart.items.some((item) => !item.available)
              }
              className="mt-6 inline-flex w-full items-center justify-between gap-3 rounded-md bg-ink px-5 py-4 text-sm font-medium text-white hover:bg-primary-hover disabled:cursor-default disabled:opacity-50"
            >
              {busy ? "Placing your order..." : "Place order"}
              <ArrowRight size={18} />
            </button>
            <p className="mt-4 flex items-center justify-center gap-2 text-[11px] text-[#839276]">
              <PackageCheck size={15} /> Availability is confirmed when you
              place your order.
            </p>
          </form>
          <aside className="min-w-0 rounded-xl border border-[#dfe4d5] bg-[#eef0e6] p-6">
            <p className="text-[9px] tracking-[2px] text-[#7c8b6d]">
              CHOSEN BY YOU
            </p>
            <h2 className="mt-3 font-[Georgia] text-3xl">
              The good things inside.
            </h2>
            <ul className="mt-6 divide-y divide-[#dce2d1]">
              {cart.items.map((item) => (
                <li
                  key={item.id}
                  className="flex justify-between gap-4 py-4 text-sm"
                >
                  <div className="min-w-0">
                    <p className="wrap-anywhere">{item.product.name}</p>
                    <p className="mt-1 text-xs text-muted">
                      {item.quantity} × {formatPrice(item.product.price)}
                    </p>
                  </div>
                  <span className="shrink-0">
                    {formatPrice(item.lineTotal)}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex justify-between gap-4 border-t border-[#dce2d1] pt-5">
              <span>Total</span>
              <strong aria-label="Order total" className="text-xl font-medium">
                {formatPrice(cart.subtotal)}
              </strong>
            </div>
            <p className="mt-4 text-xs leading-6 text-[#7c896c]">
              No additional shipping or tax charges.
            </p>
          </aside>
        </div>
      )}
    </StoreLayout>
  );
}
