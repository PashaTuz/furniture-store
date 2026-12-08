import { Link, useLocation, useParams } from "react-router-dom";
import { getStatusLabel, type Order } from "../api/orders";
import { useMyOrders } from "../hooks/useOrders";

const formatPrice = (value: number) => value.toLocaleString("uk-UA");

/**
 * Сторінка «Замовлення оформлено». Дані беремо зі state навігації (щойно створене замовлення),
 * а якщо сторінку перезавантажили — шукаємо замовлення у списку «Мої замовлення».
 */
export default function OrderSuccess() {
  const { id } = useParams();
  const location = useLocation();
  const fromState = (location.state as { order?: Order } | null)?.order;
  const hasState = fromState !== undefined && String(fromState.id) === id;

  const { data: orders, isLoading } = useMyOrders(!hasState);
  const order = hasState ? fromState : orders?.find((o) => String(o.id) === id);

  if (!hasState && isLoading) {
    return <div className="text-center py-20 text-peach-900 animate-pulse">Завантаження замовлення...</div>;
  }

  if (!order) {
    return (
      <div className="text-center py-20">
        <h1 className="text-3xl font-bold text-peach-900 mb-4">Замовлення не знайдено</h1>
        <Link to="/catalog" className="text-peach-500 hover:text-peach-900 font-medium">
          Перейти до каталогу →
        </Link>
      </div>
    );
  }

  const itemsCount = order.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="max-w-xl mx-auto text-center pb-10">
      <div className="mx-auto mb-6 w-20 h-20 rounded-full bg-peach-500 text-white text-4xl flex items-center justify-center shadow-lg" aria-hidden="true">
        ✓
      </div>
      <h1 className="text-3xl font-bold text-peach-900 mb-2">Дякуємо за замовлення!</h1>
      <p className="text-peach-900/70 mb-8">Ми отримали його і скоро зв'яжемось з вами для підтвердження.</p>

      <dl className="bg-white p-6 rounded-2xl border border-peach-100 shadow-sm text-left grid gap-3 mb-8">
        <div className="flex justify-between gap-4">
          <dt className="text-peach-900/60">Номер замовлення</dt>
          <dd className="font-bold text-peach-900">№{order.id}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-peach-900/60">Статус</dt>
          <dd className="font-medium">{getStatusLabel(order.status)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-peach-900/60">Товарів</dt>
          <dd>{itemsCount}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-peach-900/60">Доставка</dt>
          <dd className="text-right">{order.shippingAddress}</dd>
        </div>
        <div className="flex justify-between gap-4 border-t border-peach-100 pt-3">
          <dt className="font-bold text-peach-900">Разом</dt>
          <dd className="font-extrabold text-peach-500 text-xl">{formatPrice(order.total)} грн</dd>
        </div>
      </dl>

      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Link to="/profile" className="bg-peach-500 hover:bg-peach-600 text-white font-bold py-3 px-6 rounded-xl transition-all active:scale-95">
          Мої замовлення
        </Link>
        <Link to="/catalog" className="bg-peach-100 hover:bg-peach-200 text-peach-900 font-bold py-3 px-6 rounded-xl transition-all active:scale-95">
          Продовжити покупки
        </Link>
      </div>
    </div>
  );
}
