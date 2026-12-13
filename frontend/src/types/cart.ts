import type { Product } from "./product";

export interface CartItem {
  id: string;
  product: Product;
  quantity: number;
  lineTotal: string;
  available: boolean;
}

export interface Cart {
  id: string | null;
  items: CartItem[];
  totalQuantity: number;
  subtotal: string;
}
