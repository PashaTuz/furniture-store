import { useProducts } from "../hooks/useProducts";
import ProductGrid from "../components/ProductGrid";

/**
 * Сторінка /catalog.
 * Завантажує товари через React Query (useProducts) і показує три стани:
 * loading, error та empty (порожній каталог).
 * Саму сітку і картки товарів рендерять ProductGrid та ProductCard.
 */
export default function Catalog() {
  const { data: products = [], isLoading, isError } = useProducts();

  if (isLoading) {
    return (
      <div className="text-center py-20 text-peach-900 font-medium animate-pulse text-xl">
        Завантаження каталогу... 🛋️
      </div>
    );
  }

  if (isError) {
    return (
      <div className="text-center py-20 text-red-600 font-medium text-lg">Не вдалося завантажити каталог. Спробуйте пізніше.</div>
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
