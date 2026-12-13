import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { cartApi } from "../api/cart";
import { getErrorMessage } from "../api/axios";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import type { Cart } from "../types/cart";
import { CartContext } from "./CartContext";

const emptyCart: Cart = {
  id: null,
  items: [],
  totalQuantity: 0,
  subtotal: "0.00",
};

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  return (
    <CartSession key={user?.id ?? "guest"} userId={user?.id}>
      {children}
    </CartSession>
  );
}

function CartSession({
  userId,
  children,
}: {
  userId?: string;
  children: ReactNode;
}) {
  const [cart, setCart] = useState(emptyCart);
  const [loading, setLoading] = useState(Boolean(userId));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const pending = useRef(false);
  const controller = useRef<AbortController | null>(null);
  const notify = useToast();

  const refresh = useCallback(() => {
    if (!userId || pending.current) return;
    controller.current?.abort();
    const request = new AbortController();
    controller.current = request;
    cartApi
      .get(request.signal)
      .then((data) => {
        if (!request.signal.aborted) {
          setCart(data);
          setError("");
        }
      })
      .catch((error: unknown) => {
        if (!request.signal.aborted) setError(getErrorMessage(error));
      })
      .finally(() => {
        if (!request.signal.aborted) setLoading(false);
      });
  }, [userId]);

  useEffect(() => {
    if (!userId) return;
    const refreshVisible = () => {
      if (!document.hidden) refresh();
    };
    refresh();
    window.addEventListener("focus", refreshVisible);
    window.addEventListener("products-updated", refreshVisible);
    const timer = window.setInterval(refreshVisible, 30000);
    return () => {
      controller.current?.abort();
      window.removeEventListener("focus", refreshVisible);
      window.removeEventListener("products-updated", refreshVisible);
      window.clearInterval(timer);
    };
  }, [userId, refresh]);

  const change = useCallback(
    async (request: () => Promise<Cart>, success?: string) => {
      if (!userId || pending.current) return;
      pending.current = true;
      controller.current?.abort();
      setBusy(true);
      try {
        setCart(await request());
        setError("");
        if (success) notify("success", success);
      } catch (error) {
        notify("error", "Cart could not be updated", getErrorMessage(error));
        pending.current = false;
        refresh();
      } finally {
        pending.current = false;
        setBusy(false);
        setLoading(false);
      }
    },
    [userId, notify, refresh],
  );

  const add = useCallback(
    (id: string) => change(() => cartApi.add(id), "Added to your cart"),
    [change],
  );
  const update = useCallback(
    (id: string, quantity: number) =>
      change(() => cartApi.update(id, quantity)),
    [change],
  );
  const remove = useCallback(
    (id: string) => change(() => cartApi.remove(id), "Removed from your cart"),
    [change],
  );
  const checkout = useCallback(
    async (shippingAddress: string) => {
      if (!userId || pending.current)
        throw new Error("Please wait for your cart to finish updating.");
      pending.current = true;
      controller.current?.abort();
      setBusy(true);
      try {
        const order = await cartApi.checkout(shippingAddress);
        setCart(emptyCart);
        setError("");
        window.dispatchEvent(new Event("products-updated"));
        return order;
      } catch (error) {
        pending.current = false;
        refresh();
        throw error;
      } finally {
        pending.current = false;
        setBusy(false);
      }
    },
    [userId, refresh],
  );

  const value = useMemo(
    () => ({
      cart,
      loading,
      busy,
      error,
      refresh,
      add,
      update,
      remove,
      checkout,
    }),
    [cart, loading, busy, error, refresh, add, update, remove, checkout],
  );
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
