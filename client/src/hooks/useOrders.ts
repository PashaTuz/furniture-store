import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createOrder } from "../api/orders";

export const orderKeys = {
  all: ["orders"] as const,
  mine: ["orders", "mine"] as const,
};

/** Створення замовлення; після успіху оновлюємо кеш списків замовлень. */
export function useCreateOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createOrder,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: orderKeys.all }),
  });
}
