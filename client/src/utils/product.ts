import type { Product } from "../types/product";

// Головне фото товару: фото лежать у public/products.
// Якщо фото для товару немає, беремо картинку першого кольору.
export function getProductImage(product: Product): string | undefined {
  const name = product.name.toLowerCase();
  if (name.includes("пуф")) return "/products/pufik/puf 5v1.jpg";
  if (name.includes("стіл")) return "/products/stil/transformer.jpg";
  return product.colors.find((c) => c.imageUrl)?.imageUrl ?? undefined;
}

// Мінімальна ціна серед усіх розмірів (якщо розмірів немає — null)
export function getMinPrice(product: Product): number | null {
  const prices = product.sizes.map((s) => s.price);
  return prices.length > 0 ? Math.min(...prices) : null;
}
