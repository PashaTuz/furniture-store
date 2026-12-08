import { Link } from "react-router-dom";
import { getStatusLabel, type MyOrder } from "../api/orders";
import { useMyOrders } from "../hooks/useOrders";
import Skeleton from "./Skeleton";
import { formatOrderDate } from "../utils/formatOrderDate";

const formatPrice = (value: number) => value.toLocaleString("uk-UA");

const STATUS_STYLES: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-800",
  PAID: "bg-green-100 text-green-800",
  SHIPPED: "bg-blue-100 text-blue-800",
  DELIVERED: "bg-emerald-100 text-emerald-800",
  CANCELED: "bg-red-100 text-red-700",
};

function OrderCard({ order }: { order: MyOrder }) {
  return (
    <li className="bg-white p-5 rounded-2xl border border-peach-100 shadow-sm">
      <div className="flex flex-wrap justify-between items-center gap-2 mb-3">
        <div>
          <p className="font-bold text-peach-900">Замовлення №{order.id}</p>
          <p className="text-sm text-peach-900/60">{formatOrderDate(order.createdAt)}</p>
        </div>
        <span className={`px-3 py-1 rounded-full text-sm font-medium ${STATUS_STYLES[order.status] ?? "bg-gray-100 text-gray-700"}`}>
          {getStatusLabel(order.status)}
        </span>
      </div>

      <ul className="text-sm grid gap-1 mb-3">
        {order.items.map((item) => (
          <li key={item.id} className="flex justify-between gap-2">
            <span>
              {item.product?.name ?? "Товар"} <span className="text-peach-900/60">× {item.quantity}</span>
            </span>
            <span className="whitespace-nowrap">{formatPrice(item.price * item.quantity)} грн</span>
          </li>
        ))}
      </ul>

      <p className="text-sm text-peach-900/60 mb-3">Доставка: {order.shippingAddress}</p>
      <p className="border-t border-peach-100 pt-3 flex justify-between font-bold text-peach-900">
        <span>Разом</span>
        <span className="text-peach-500">{formatPrice(order.total)} грн</span>
      </p>
    </li>
  );
}

/** Список замовлень поточного користувача (для сторінки профілю). */
export default function MyOrders() {
  const { data: orders, isLoading, isError, refetch } = useMyOrders();

  return (
    <section className="mt-10" aria-labelledby="my-orders-title">
      <h2 id="my-orders-title" className="text-2xl font-bold text-peach-900 mb-4">
        Мої замовлення
      </h2>

      {isLoading && (
        <div role="status" aria-label="Завантаження замовлень" className="grid gap-4">
          <Skeleton className="h-40 w-full rounded-2xl" />
          <Skeleton className="h-40 w-full rounded-2xl" />
        </div>
      )}

      {isError && (
        <div role="alert" className="text-center bg-white p-6 rounded-2xl border border-peach-100">
          <p className="text-red-600 mb-3">Не вдалося завантажити замовлення.</p>
          <button type="button" onClick={() => refetch()} className="text-peach-500 hover:text-peach-900 font-medium">
            Спробувати ще раз
          </button>
        </div>
      )}

      {orders && orders.length === 0 && (
        <div className="text-center bg-white p-8 rounded-2xl border border-peach-100">
          <p className="text-peach-900/70 mb-3">У вас ще немає замовлень.</p>
          <Link to="/catalog" className="text-peach-500 hover:text-peach-900 font-medium">
            Перейти до каталогу →
          </Link>
        </div>
      )}

      {orders && orders.length > 0 && (
        <ul className="grid gap-4">
          {orders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </ul>
      )}
    </section>
  );
}
