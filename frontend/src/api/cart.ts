import { api } from "./axios";
import type { Cart } from "../types/cart";
import type { Order } from "../types/order";

export const cartApi = {
  get: (signal: AbortSignal) =>
    api.get<Cart>("/cart", { signal }).then((response) => response.data),
  add: (productId: string) =>
    api
      .post<Cart>("/cart/items", { productId, quantity: 1 })
      .then((response) => response.data),
  update: (id: string, quantity: number) =>
    api
      .patch<Cart>(`/cart/items/${id}`, { quantity })
      .then((response) => response.data),
  remove: (id: string) =>
    api.delete<Cart>(`/cart/items/${id}`).then((response) => response.data),
  checkout: (shippingAddress: string) =>
    api
      .post<Order>("/orders/checkout", { shippingAddress })
      .then((response) => response.data),
};
