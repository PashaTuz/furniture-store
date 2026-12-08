import { Link } from "react-router-dom";
import { useToast } from "../components/toast/ToastContext";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { changeQuantity, clearCart, removeFromCart } from "../store/cartSlice";

export default function Cart() {
  const items = useAppSelector((state) => state.cart.items);
  const dispatch = useAppDispatch();
  const { showToast } = useToast();

  if (items.length === 0) {
    return (
      <div className="text-center py-20">
        <h1 className="text-3xl font-bold text-peach-900 mb-4">🛒 Ваш кошик порожній</h1>
        <Link to="/catalog" className="text-peach-500 hover:text-peach-900 font-medium transition-colors">
          Перейти до каталогу →
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto pb-10">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-peach-900">🛒 Ваш кошик</h1>
        <button
          type="button"
          onClick={() => {
            dispatch(clearCart());
            showToast("Кошик очищено", "info");
          }}
          className="text-sm text-peach-900/60 hover:text-red-600 transition-colors"
        >
          Очистити кошик
        </button>
      </div>

      <ul className="grid gap-4">
        {items.map((item) => (
          <li
            key={item.key}
            className="bg-white p-4 rounded-2xl border border-peach-100 shadow-sm flex gap-4 items-center"
          >
            <div className="w-20 h-20 rounded-xl overflow-hidden bg-peach-50 shrink-0">
              {item.image && <img src={item.image} alt={item.name} className="w-full h-full object-cover" />}
            </div>

            <div className="flex-1 min-w-0">
              <Link to={`/product/${item.productId}`} className="font-bold text-peach-900 hover:text-peach-500">
                {item.name}
              </Link>
              <p className="text-sm text-peach-900/60">
                {item.sizeName}
                {item.colorName ? ` · ${item.colorName}` : ""}
              </p>
              <p className="text-peach-500 font-bold">{item.price} грн</p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Зменшити кількість"
                disabled={item.quantity <= 1}
                onClick={() => dispatch(changeQuantity({ key: item.key, quantity: item.quantity - 1 }))}
                className="w-8 h-8 rounded-full bg-peach-100 hover:bg-peach-200 disabled:opacity-40 font-bold"
              >
                −
              </button>
              <span className="w-8 text-center font-medium" aria-live="polite">
                {item.quantity}
              </span>
              <button
                type="button"
                aria-label="Збільшити кількість"
                onClick={() => dispatch(changeQuantity({ key: item.key, quantity: item.quantity + 1 }))}
                className="w-8 h-8 rounded-full bg-peach-100 hover:bg-peach-200 font-bold"
              >
                +
              </button>
            </div>

            <button
              type="button"
              aria-label={`Видалити ${item.name} з кошика`}
              onClick={() => {
                dispatch(removeFromCart(item.key));
                showToast(`«${item.name}» видалено з кошика`, "info");
              }}
              className="text-peach-900/50 hover:text-red-600 transition-colors text-xl px-2"
            >
              ✕
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
