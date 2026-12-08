import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { clearCart, selectCartCount, selectCartTotal } from "../store/cartSlice";
import { setShippingDetails } from "../store/checkoutSlice";
import { checkoutSchema, type CheckoutDetails, type CheckoutFormValues } from "../schemas/checkout";
import { buildOrderPayload, getOrderErrorMessage } from "../api/orders";
import { useCreateOrder } from "../hooks/useOrders";

const inputClass =
  "w-full px-4 py-3 rounded-xl border bg-white focus:outline-none focus:ring-2 focus:ring-peach-500";
const formatPrice = (value: number) => value.toLocaleString("uk-UA");

export default function Checkout() {
  const items = useAppSelector((state) => state.cart.items);
  const total = useAppSelector(selectCartTotal);
  const count = useAppSelector(selectCartCount);
  const saved = useAppSelector((state) => state.checkout.details);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const createOrder = useCreateOrder();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CheckoutFormValues, unknown, CheckoutDetails>({
    resolver: zodResolver(checkoutSchema),
    // Якщо користувач уже вводив дані (і повернувся) — підставляємо їх
    defaultValues: saved ?? { city: "", address: "", phone: "", comment: "" },
  });

  // Замовлення вже оформлено: кошик очистився, а роутер ще переходить на сторінку успіху —
  // не показуємо на цю мить «Нічого оформлювати»
  if (items.length === 0 && createOrder.isSuccess) return null;

  if (items.length === 0) {
    return (
      <div className="text-center py-20">
        <h1 className="text-3xl font-bold text-peach-900 mb-4">Нічого оформлювати</h1>
        <p className="text-peach-900/70 mb-4">Ваш кошик порожній.</p>
        <Link to="/catalog" className="text-peach-500 hover:text-peach-900 font-medium">
          Перейти до каталогу →
        </Link>
      </div>
    );
  }

  const onSubmit = async (details: CheckoutDetails) => {
    // Запам'ятовуємо дані доставки: якщо замовлення не вийде, вводити їх знову не доведеться
    dispatch(setShippingDetails(details));
    try {
      const order = await createOrder.mutateAsync(buildOrderPayload(items, details));
      // Спершу йдемо на сторінку успіху (передаємо замовлення у state, щоб не робити зайвий запит),
      // і лише потім очищуємо кошик — інакше на мить мигне «Нічого оформлювати»
      navigate(`/order-success/${order.id}`, { state: { order }, replace: true });
      dispatch(clearCart());
    } catch {
      // Помилку показуємо під формою (через createOrder.error), кошик лишається цілим
    }
  };

  const field = (name: keyof CheckoutFormValues, label: string, props: React.ComponentProps<"input"> = {}) => (
    <div>
      <label htmlFor={name} className="block text-sm font-medium text-peach-900 mb-1">
        {label}
      </label>
      <input
        id={name}
        aria-invalid={errors[name] ? "true" : "false"}
        className={`${inputClass} ${errors[name] ? "border-red-500" : "border-peach-100"}`}
        {...props}
        {...register(name)}
      />
      {errors[name] && <p className="text-red-600 text-sm mt-1">{errors[name]?.message}</p>}
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto pb-10">
      <h1 className="text-3xl font-bold text-peach-900 mb-8">Оформлення замовлення</h1>

      <div className="grid md:grid-cols-5 gap-8">
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="md:col-span-3 grid gap-4">
          <h2 className="text-lg font-bold text-peach-900">Доставка</h2>
          {field("city", "Місто", { autoComplete: "address-level2", placeholder: "Варшава" })}
          {field("address", "Вулиця, будинок, квартира", { autoComplete: "street-address", placeholder: "вул. Квіткова 12, кв. 5" })}
          {field("phone", "Телефон", { type: "tel", autoComplete: "tel", placeholder: "+48 600 123 456" })}
          <div>
            <label htmlFor="comment" className="block text-sm font-medium text-peach-900 mb-1">
              Коментар (необов'язково)
            </label>
            <textarea
              id="comment"
              rows={3}
              className={`${inputClass} border-peach-100`}
              {...register("comment")}
            />
            {errors.comment && <p className="text-red-600 text-sm mt-1">{errors.comment.message}</p>}
          </div>

          {createOrder.isError && (
            <p role="alert" className="text-red-600 text-sm">
              {getOrderErrorMessage(createOrder.error)}
            </p>
          )}

          <button
            type="submit"
            disabled={createOrder.isPending}
            className="w-full bg-peach-500 hover:bg-peach-600 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold py-3 rounded-xl transition-all active:scale-95"
          >
            {createOrder.isPending ? "Оформлюємо..." : "Оформити замовлення"}
          </button>
        </form>

        <aside className="md:col-span-2 bg-white p-6 rounded-2xl border border-peach-100 shadow-sm h-fit">
          <h2 className="text-lg font-bold text-peach-900 mb-4">Ваше замовлення</h2>
          <ul className="grid gap-2 text-sm mb-4">
            {items.map((item) => (
              <li key={item.key} className="flex justify-between gap-2">
                <span>
                  {item.name} <span className="text-peach-900/60">× {item.quantity}</span>
                </span>
                <span className="whitespace-nowrap">{formatPrice(item.price * item.quantity)} грн</span>
              </li>
            ))}
          </ul>
          <p className="border-t border-peach-100 pt-3 flex justify-between font-bold text-peach-900">
            <span>Разом ({count})</span>
            <span className="text-peach-500">{formatPrice(total)} грн</span>
          </p>
        </aside>
      </div>
    </div>
  );
}
