import { useEffect, useState } from "react";
import api from "../api/axios";
import type { Product } from "../types/product";
import ProductGrid from "../components/ProductGrid";

/**
 * Сторінка /catalog.
 * Завантажує товари через спільний axios-інстанс і показує три стани:
 * loading, error та empty (порожній каталог).
 * Саму сітку і картки товарів рендерять ProductGrid та ProductCard.
 */
export default function Catalog() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Прапорець, щоб не оновлювати стан після розмонтування компонента
    let cancelled = false;

    api
      .get<Product[]>("/products")
      .then((res) => {
        if (!cancelled) setProducts(res.data);
      })
      .catch((err) => {
        console.error("Помилка завантаження каталогу:", err);
        if (!cancelled) setError("Не вдалося завантажити каталог. Спробуйте пізніше.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="text-center py-20 text-peach-900 font-medium animate-pulse text-xl">
        Завантаження каталогу... 🛋️
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-20 text-red-600 font-medium text-lg">{error}</div>
    );
  }

  return (
    <div className="pb-10">
      <h1 className="text-2xl md:text-4xl font-bold mb-8 text-peach-900 tracking-tight text-center md:text-left">
        Каталог меблів
      </h1>

      <ProductGrid products={products} />
    </div>
  );
}
