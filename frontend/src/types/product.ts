export interface Product {
  id: string;
  name: string;
  description: string;
  price: number | string;
  imageUrl: string | null;
  category: string;
  stock: number;
}

export type ProductInput = Omit<Product, "id" | "price"> & { price: number };
export type ProductUpdate = Partial<ProductInput> & { expectedStock?: number };

export interface ProductQuery {
  search?: string;
  category?: string;
  page?: number;
  limit?: number;
  sort?: string;
}

export interface ProductPage {
  products: Product[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  categories: string[];
}

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});
export const formatPrice = (price: number | string) =>
  currency.format(Number(price));
