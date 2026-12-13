import type { Product } from '../products/product-models/product.model.js';

export interface CartResponse {
  id: string | null;
  items: { id: string; product: Product; quantity: number; lineTotal: string; available: boolean }[];
  totalQuantity: number;
  subtotal: string;
}
