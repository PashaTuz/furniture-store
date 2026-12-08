import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createOrder, fetchMyOrders } from "../api/orders";

export const orderKeys = {
  all: ["orders"] as const,
  mine: ["orders", "mine"] as const,
};

/** Замовлення поточного користувача. */
export function useMyOrders(enabled = true) {
  return useQuery({ queryKey: orderKeys.mine, queryFn: fetchMyOrders, enabled });
}

/** Створення замовлення; після успіху оновлюємо кеш списків замовлень. */
export function useCreateOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createOrder,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: orderKeys.all }),
  });
}
