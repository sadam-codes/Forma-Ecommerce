import { ShoppingBag } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useCart } from "../hooks/useCart";
import type { Product } from "../types/product";

export function AddToCartButton({ product }: { product: Product }) {
  const { user } = useAuth();
  const { add, cart, busy, loading } = useCart();
  const navigate = useNavigate();
  const quantity =
    cart.items.find((item) => item.product.id === product.id)?.quantity ?? 0;
  const full = quantity >= product.stock;
  return (
    <button
      className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-md border border-[#d9dfd1] px-2 py-3 text-[11px] text-ink transition hover:bg-[#e8edde] disabled:cursor-default disabled:opacity-45 sm:text-xs"
      disabled={busy || loading || full}
      aria-label={`Add ${product.name} to cart`}
      onClick={() => (user ? void add(product.id) : navigate("/login"))}
    >
      <ShoppingBag size={15} className="shrink-0" />
      {product.stock === 0
        ? "Out of stock"
        : full
          ? "Stock limit reached"
          : quantity
            ? `Add another (${quantity} in cart)`
            : "Add to cart"}
    </button>
  );
}
