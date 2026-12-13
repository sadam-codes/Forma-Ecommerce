import { resolveImageUrl } from "../api/imageUrl";
import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import {
  ArrowRight,
  Minus,
  PackageOpen,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { StoreLayout } from "../components/StoreLayout";
import { useAuth } from "../hooks/useAuth";
import { useCart } from "../hooks/useCart";
import { useToast } from "../hooks/useToast";
import { formatPrice } from "../types/product";
import type { CartItem } from "../types/cart";

function Quantity({ item }: { item: CartItem }) {
  const [value, setValue] = useState(String(item.quantity));
  const { update, busy } = useCart();
  const notify = useToast();
  const stock = item.product.stock;
  function save() {
    const quantity = Number(value);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > stock) {
      setValue(String(item.quantity));
      notify(
        "error",
        "Check the quantity",
        `Choose between 1 and ${stock} items.`,
      );
    } else if (quantity !== item.quantity) {
      setValue(String(item.quantity));
      void update(item.id, quantity);
    }
  }
  return (
    <div className="inline-flex items-center rounded-md border border-[#dce1d3] bg-surface [&>button]:grid [&>button]:size-9 [&>button]:place-items-center [&>button]:text-[#526749] [&>button:disabled]:opacity-30">
      <button
        aria-label={`Decrease quantity of ${item.product.name}`}
        disabled={busy || item.quantity <= 1 || !stock}
        onClick={() => void update(item.id, Math.min(item.quantity - 1, stock))}
      >
        <Minus size={14} />
      </button>
      <input
        className="w-12 border-0 bg-transparent text-center text-sm outline-none"
        type="number"
        min={1}
        max={stock}
        value={value}
        disabled={busy || !stock}
        aria-label={`Quantity for ${item.product.name}`}
        onChange={(event) => setValue(event.target.value)}
        onBlur={save}
        onKeyDown={(event) => {
          if (event.key === "Enter") event.currentTarget.blur();
        }}
      />
      <button
        aria-label={`Increase quantity of ${item.product.name}`}
        disabled={busy || item.quantity >= stock}
        onClick={() => void update(item.id, item.quantity + 1)}
      >
        <Plus size={14} />
      </button>
    </div>
  );
}

export function CartPage() {
  const { user } = useAuth();
  const { cart, loading, busy, error, refresh, remove, update } = useCart();
  if (!user) return <Navigate to="/login" replace />;
  return (
    <StoreLayout>
      <div className="border-b border-[#e0e4d7] pt-4 pb-8">
        <p className="text-[10px] font-semibold tracking-[2px] text-muted">
          SAVED FOR YOUR EVERYDAY
        </p>
        <h1 className="mt-4 font-[Georgia] text-4xl tracking-tight sm:text-5xl">
          Your little <em className="text-accent">collection.</em>
        </h1>
        <p className="mt-4 text-sm text-[#858e79]">
          {cart.totalQuantity} {cart.totalQuantity === 1 ? "piece" : "pieces"}{" "}
          in your cart. Good choices, all of them.
        </p>
      </div>
      {error && (
        <div
          role="alert"
          className="my-5 flex flex-wrap items-center gap-3 rounded-md bg-[#f7eade] p-4 text-sm text-[#875e45]"
        >
          {error}
          <button className="underline" onClick={refresh}>
            Try again
          </button>
        </div>
      )}
      {loading ? (
        <p role="status" className="py-20 text-center text-muted">
          Gathering your favorites...
        </p>
      ) : cart.items.length === 0 ? (
        <div className="flex flex-col items-center gap-5 py-20 text-center text-[#7b896c]">
          <ShoppingBag size={44} strokeWidth={1} />
          <h2 className="font-[Georgia] text-3xl text-ink">
            Room for something lovely.
          </h2>
          <p className="text-sm">
            Your cart is waiting for its first favorite.
          </p>
          <Link
            to="/products"
            className="mt-2 inline-flex items-center gap-4 rounded-md bg-ink px-6 py-4 text-sm text-white"
          >
            Explore the collection <ArrowRight size={16} />
          </Link>
        </div>
      ) : (
        <div className="grid items-start gap-8 py-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-12">
          <div className="min-w-0 divide-y divide-[#e2e6da]">
            {cart.items.map((item) => (
              <article
                key={item.id}
                className="grid grid-cols-[76px_minmax(0,1fr)] gap-4 py-6 first:pt-0 sm:grid-cols-[120px_minmax(0,1fr)] sm:gap-6"
              >
                <div className="relative grid aspect-square place-items-center overflow-hidden rounded-lg bg-[#eeeee5] text-[#a7b299]">
                  <PackageOpen size={30} strokeWidth={1} />
                  {item.product.imageUrl && (
                    <img
                      src={resolveImageUrl(item.product.imageUrl)}
                      alt={item.product.name}
                      className="absolute size-full object-cover"
                    />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[10px] tracking-wide text-[#89967a]">
                        {item.product.category}
                      </p>
                      <h2 className="mt-1 font-[Georgia] text-xl wrap-anywhere sm:text-2xl">
                        {item.product.name}
                      </h2>
                    </div>
                    <button
                      aria-label={`Remove ${item.product.name} from cart`}
                      disabled={busy}
                      onClick={() => void remove(item.id)}
                      className="shrink-0 rounded p-2 text-[#939b87] hover:bg-[#f2e7df] hover:text-[#9d624d] disabled:opacity-40"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                  <p className="mt-2 text-xs text-[#89917d]">
                    {formatPrice(item.product.price)} each ·{" "}
                    {item.product.stock} available
                  </p>
                  {!item.available && (
                    <div
                      role="alert"
                      className="mt-3 rounded-md bg-[#f7eade] p-3 text-xs leading-relaxed text-[#875e45]"
                    >
                      {item.product.stock
                        ? `Only ${item.product.stock} available. Please update your quantity.`
                        : "This piece is currently out of stock. Please remove it from your cart."}
                      {item.product.stock > 0 && (
                        <button
                          disabled={busy}
                          className="mt-1 block font-semibold underline"
                          onClick={() =>
                            void update(item.id, item.product.stock)
                          }
                        >
                          Use available stock
                        </button>
                      )}
                    </div>
                  )}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <Quantity key={`${item.id}-${item.quantity}`} item={item} />
                    <span className="text-sm font-medium text-ink">
                      {formatPrice(item.lineTotal)}
                    </span>
                  </div>
                </div>
              </article>
            ))}
            <Link
              to="/products"
              className="inline-flex items-center gap-3 pt-6 text-sm text-[#607451]"
            >
              Continue exploring <ArrowRight size={15} />
            </Link>
          </div>
          <aside className="rounded-xl border border-[#dfe4d5] bg-[#eef0e6] p-6 lg:sticky lg:top-6">
            <p className="text-[9px] tracking-[2px] text-[#7c8b6d]">
              A FEW GOOD THINGS
            </p>
            <h2 className="mt-3 font-[Georgia] text-3xl">
              Your bag, at a glance.
            </h2>
            <div className="mt-7 flex justify-between border-y border-[#dce2d1] py-5 text-sm">
              <span>Subtotal ({cart.totalQuantity} items)</span>
              <strong
                aria-label="Cart subtotal"
                className="text-lg font-medium"
              >
                {formatPrice(cart.subtotal)}
              </strong>
            </div>
            <p className="mt-5 text-xs leading-6 text-[#7c896c]">
              Items in your cart are not reserved. Availability and prices are
              confirmed when you place your order.
            </p>
            <Link
              to="/checkout"
              aria-disabled={
                busy ||
                Boolean(error) ||
                cart.items.some((item) => !item.available)
              }
              onClick={(event) => {
                if (busy || error || cart.items.some((item) => !item.available))
                  event.preventDefault();
              }}
              className="mt-6 flex items-center justify-between gap-3 rounded-md bg-ink px-4 py-4 text-sm text-white hover:bg-primary-hover aria-disabled:cursor-default aria-disabled:opacity-50"
            >
              Continue to checkout <ArrowRight size={17} />
            </Link>
            {cart.items.some((item) => !item.available) && (
              <p className="mt-4 text-xs text-[#98664d]">
                Some quantities need your attention.
              </p>
            )}
          </aside>
        </div>
      )}
    </StoreLayout>
  );
}
