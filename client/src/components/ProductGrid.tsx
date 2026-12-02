import type { Product } from "../types/product";
import ProductCard from "./ProductCard";

interface ProductGridProps {
  products: Product[];
}

/**
 * Адаптивна сітка карток товарів: 1 колонка на телефоні, до 4 на широкому екрані.
 * Якщо товарів немає, показує повідомлення.
 */
export default function ProductGrid({ products }: ProductGridProps) {
  if (products.length === 0) {
    return (
      <p className="text-center py-20 text-peach-900/70 text-lg">
        Поки що в каталозі немає товарів.
      </p>
    );
  }

  return (
    <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
      {products.map((product) => (
        <li key={product.id} className="flex flex-col">
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  );
}
