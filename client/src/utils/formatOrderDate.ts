// Дата замовлення: «8 грудня 2026 р.»; якщо дата пошкоджена — порожній рядок
export function formatOrderDate(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime())
    ? ""
    : date.toLocaleDateString("uk-UA", { day: "numeric", month: "long", year: "numeric" });
}
