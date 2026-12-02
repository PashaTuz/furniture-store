import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createProduct,
  fetchProduct,
  fetchProducts,
  type CreateProductPayload,
} from "../api/products";

// Ключі кешу: за ними React Query розрізняє й оновлює дані
export const productKeys = {
  all: ["products"] as const,
  detail: (id: string) => ["products", id] as const,
};

/** Список усіх товарів (Home, Catalog). Кешується, тож повторні заходи не вантажать сервер. */
export function useProducts() {
  return useQuery({
    queryKey: productKeys.all,
    queryFn: fetchProducts,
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
