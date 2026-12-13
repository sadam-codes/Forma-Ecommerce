import { api } from "./axios";
import type { ProductInput, ProductUpdate } from "../types/product";

export const productsApi = {
  save: (id: string | undefined, data: ProductInput | ProductUpdate) =>
    id ? api.put(`/products/${id}`, data) : api.post("/products", data),
  remove: (id: string) => api.delete(`/products/${id}`),
  discardImage: (url: string) => api.delete(`/products/images/${url.split("/").pop()}`),
  async upload(image: File) {
    const form = new FormData();
    form.append("image", image);
    const { data } = await api.post<{ imageUrl: string }>(
      "/products/images",
      form,
    );
    return data.imageUrl;
  },
};
