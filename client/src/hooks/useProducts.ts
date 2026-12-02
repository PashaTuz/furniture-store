import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createProduct,
  fetchProduct,
  fetchProducts,
  type CreateProductPayload,
  type ProductFilters,
} from "../api/products";

// Ключі кешу: за ними React Query розрізняє й оновлює дані.
// Усі вони починаються з ["products"], тож invalidateQueries(productKeys.all) скидає все одразу.
export const productKeys = {
  all: ["products"] as const,
  list: (filters: ProductFilters) => ["products", "list", filters] as const,
  detail: (id: string) => ["products", "detail", id] as const,
};

/**
 * Список товарів (Home, Catalog) з необов'язковими фільтрами.
 * Кожна комбінація фільтрів кешується окремо; поки вантажаться нові результати,
 * на екрані лишаються попередні (без «миготіння» під час набору в пошуку).
 */
export function useProducts(filters: ProductFilters = {}) {
  return useQuery({
    queryKey: productKeys.list(filters),
    queryFn: () => fetchProducts(filters),
    placeholderData: keepPreviousData,
  });
}

/** Один товар за id (сторінка /product/:id). Не запускається, поки id немає. */
export function useProduct(id: string | undefined) {
  return useQuery({
    queryKey: productKeys.detail(id ?? ""),
    queryFn: () => fetchProduct(id as string),
    enabled: Boolean(id),
  });
}

/** Створення товару. Після успіху скидає кеш, і каталог одразу показує новий товар. */
export function useCreateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateProductPayload) => createProduct(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: productKeys.all }),
  });
}
