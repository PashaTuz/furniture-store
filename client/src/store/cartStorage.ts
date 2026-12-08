import type { CartItem } from "./cartSlice";

const STORAGE_KEY = "cart";

// Перевіряємо, що з localStorage прийшов саме рядок кошика, а не сміття
// (дані там можна змінити вручну або вони можуть бути зі старої версії).
function isCartItem(value: unknown): value is CartItem {
  if (typeof value !== "object" || value === null) return false;
  const i = value as Record<string, unknown>;
  return (
    typeof i.key === "string" &&
    typeof i.productId === "string" &&
    typeof i.name === "string" &&
    typeof i.sizeId === "string" &&
    typeof i.sizeName === "string" &&
    typeof i.price === "number" &&
    typeof i.quantity === "number" &&
    Number.isInteger(i.quantity) &&
    i.quantity >= 1
  );
}

/** Читає кошик із localStorage. Якщо даних немає або вони пошкоджені — повертає порожній кошик. */
export function loadCartItems(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isCartItem) : [];
  } catch {
    return [];
  }
}

/** Зберігає кошик у localStorage (помилки, наприклад приватний режим, ігноруємо). */
export function saveCartItems(items: CartItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // localStorage недоступний або переповнений — кошик просто не збережеться
  }
}
