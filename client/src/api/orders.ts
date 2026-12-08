import api from "./axios";
import type { CartItem } from "../store/cartSlice";
import type { CheckoutDetails } from "../schemas/checkout";

export interface OrderItem {
  id: number;
  orderId: number;
  productId: string;
  sizeId: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: number;
  userId: string;
  shippingAddress: string;
  total: number;
  status: string;
  createdAt: string;
  items: OrderItem[];
}

export interface CreateOrderPayload {
  shippingAddress: string;
  items: { productId: string; sizeId: string; quantity: number }[];
}

/**
 * Збирає з даних форми один рядок адреси: на сервері для замовлення є лише поле адреси,
 * тому телефон і коментар додаємо в нього.
 */
export function buildShippingAddress({ city, address, phone, comment }: CheckoutDetails): string {
  const parts = [`${city}, ${address}`, `тел.: ${phone}`];
  if (comment) parts.push(`коментар: ${comment}`);
  return parts.join("; ");
}

/**
 * Готує тіло запиту POST /orders. Ціни не відправляємо: сервер сам бере їх з бази,
 * щоб їх не можна було підмінити в браузері.
 */
export function buildOrderPayload(items: CartItem[], details: CheckoutDetails): CreateOrderPayload {
  return {
    shippingAddress: buildShippingAddress(details),
    items: items.map(({ productId, sizeId, quantity }) => ({ productId, sizeId, quantity })),
  };
}

/** Мої замовлення (GET /orders/my-orders): сервер додає до позицій дані про товар. */
export interface MyOrderItem extends OrderItem {
  product?: { id: string; name: string };
}
export interface MyOrder extends Omit<Order, "items"> {
  items: MyOrderItem[];
}

export async function fetchMyOrders(): Promise<MyOrder[]> {
  const { data } = await api.get<MyOrder[]>("/orders/my-orders");
  return data;
}

export const ORDER_STATUS_LABELS: Record<string, string> = {
  PENDING: "Очікує обробки",
  PAID: "Оплачено",
  SHIPPED: "Відправлено",
  DELIVERED: "Доставлено",
  CANCELED: "Скасовано",
};

export const getStatusLabel = (status: string): string => ORDER_STATUS_LABELS[status] ?? status;

export async function createOrder(payload: CreateOrderPayload): Promise<Order> {
  const { data } = await api.post<Order>("/orders", payload);
  return data;
}

/** Перекладає помилку запиту на зрозуміле користувачу повідомлення. */
export function getOrderErrorMessage(error: unknown): string {
  const response = (error as { response?: { status?: number; data?: { error?: string } } } | null)?.response;
  if (!response) return "Немає зв'язку із сервером. Перевірте інтернет і спробуйте ще раз.";
  if (response.status === 401) return "Сесія закінчилась. Увійдіть знову, щоб оформити замовлення.";
  if (response.status === 404) return "Деяких товарів із кошика вже немає в наявності. Оновіть кошик.";
  return response.data?.error || "Не вдалося оформити замовлення. Спробуйте пізніше.";
}
