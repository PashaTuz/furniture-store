import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { loadCartItems } from "./cartStorage";

/** Один рядок у кошику: товар + вибраний розмір (і, за потреби, колір). */
export interface CartItem {
  /** Унікальний ключ рядка: той самий товар з іншим розміром чи кольором — окремий рядок */
  key: string;
  productId: string;
  name: string;
  sizeId: string;
  sizeName: string;
  colorId: string | null;
  colorName: string | null;
  price: number;
  image: string | null;
  quantity: number;
}

export type AddToCartPayload = Omit<CartItem, "key" | "quantity">;

interface CartState {
  items: CartItem[];
}

// Початковий стан беремо з localStorage, щоб кошик пережив перезавантаження сторінки
const initialState: CartState = { items: loadCartItems() };

export const makeCartKey = (productId: string, sizeId: string, colorId: string | null) =>
  `${productId}:${sizeId}:${colorId ?? "none"}`;

const MIN_QTY = 1;
const MAX_QTY = 99;

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    // Додати товар: якщо такий рядок уже є — збільшуємо кількість
    addToCart(state, action: PayloadAction<AddToCartPayload>) {
      const key = makeCartKey(action.payload.productId, action.payload.sizeId, action.payload.colorId);
      const existing = state.items.find((i) => i.key === key);
      if (existing) {
        existing.quantity = Math.min(existing.quantity + 1, MAX_QTY);
      } else {
        state.items.push({ ...action.payload, key, quantity: 1 });
      }
    },
    // Видалити рядок повністю
    removeFromCart(state, action: PayloadAction<string>) {
      state.items = state.items.filter((i) => i.key !== action.payload);
    },
    // Змінити кількість (у межах 1–99)
    changeQuantity(state, action: PayloadAction<{ key: string; quantity: number }>) {
      const item = state.items.find((i) => i.key === action.payload.key);
      if (!item) return;
      item.quantity = Math.min(Math.max(action.payload.quantity, MIN_QTY), MAX_QTY);
    },
    clearCart(state) {
      state.items = [];
    },
  },
});

export const { addToCart, removeFromCart, changeQuantity, clearCart } = cartSlice.actions;
export default cartSlice.reducer;

// Селектор: загальна кількість штук (для бейджа в хедері)
export const selectCartCount = (state: { cart: CartState }) =>
  state.cart.items.reduce((sum, i) => sum + i.quantity, 0);

// Селектор: загальна сума кошика (ціна × кількість по всіх рядках).
// Округлюємо до копійок, щоб уникнути похибок дробових чисел (0.1 + 0.2).
export const selectCartTotal = (state: { cart: CartState }) =>
  Math.round(state.cart.items.reduce((sum, i) => sum + i.price * i.quantity, 0) * 100) / 100;
