import { createContext } from "react";
import type { Cart } from "../types/cart";
import type { Order } from "../types/order";

export const CartContext = createContext<{
  cart: Cart;
  loading: boolean;
  busy: boolean;
  error: string;
  refresh: () => void;
  add: (productId: string) => Promise<void>;
  update: (itemId: string, quantity: number) => Promise<void>;
  remove: (itemId: string) => Promise<void>;
  checkout: (shippingAddress: string) => Promise<Order>;
} | null>(null);
