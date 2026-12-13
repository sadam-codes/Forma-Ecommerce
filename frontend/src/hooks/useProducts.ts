import { useApi } from "./useApi";
import { useDebouncedValue } from "./useDebouncedValue";
import type { ProductPage, ProductQuery } from "../types/product";

export function useProducts(query?: ProductQuery) {
  const search = useDebouncedValue(query?.search ?? "");
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(
    query ? { ...query, search } : {},
  )) {
    if (value !== undefined && value !== "") params.set(key, String(value));
  }
  const { data, loading, error, reload } = useApi<ProductPage>(
    `/products${params.size ? `?${params}` : ""}`,
    true,
  );
  return {
    products: data?.products ?? [],
    total: data?.total ?? 0,
    totalPages: data?.totalPages ?? 0,
    categories: data?.categories ?? [],
    loading: loading || search !== (query?.search ?? ""),
    error,
    reload,
  };
}
