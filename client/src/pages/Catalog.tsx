import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useProducts } from "../hooks/useProducts";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import CatalogFilters from "../components/CatalogFilters";
import ProductGridSkeleton from "../components/ProductGridSkeleton";
import ProductGrid from "../components/ProductGrid";

/**
 * Сторінка /catalog.
 * Показує товари з пошуком за назвою і фільтром за категорією.
 * Фільтри живуть в адресі (?search=...&category=...), тому посилання на
 * відфільтрований каталог можна зберегти чи надіслати, а кнопка «Назад» працює.
 * Дані завантажує React Query (useProducts), сітку рендерять ProductGrid та ProductCard.
 */
export default function Catalog() {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlSearch = searchParams.get("search") ?? "";
  const category = searchParams.get("category") ?? "";

  // Текст у полі пошуку змінюється одразу, а в адресу (і в запит) потрапляє з затримкою
  const [searchInput, setSearchInput] = useState(urlSearch);
  const debouncedSearch = useDebouncedValue(searchInput.trim(), 300);

  useEffect(() => {
    setSearchParams(
      (prev) => {
        if ((prev.get("search") ?? "") === debouncedSearch) return prev;
        const next = new URLSearchParams(prev);
        if (debouncedSearch) next.set("search", debouncedSearch);
        else next.delete("search");
        return next;
      },
      { replace: true },
    );
  }, [debouncedSearch, setSearchParams]);

  const hasFilters = urlSearch !== "" || category !== "";

  // Результати залежать від того, що зараз в адресі
  const filters = useMemo(
    () => ({
      ...(urlSearch ? { search: urlSearch } : {}),
      ...(category ? { category } : {}),
    }),
    [urlSearch, category],
  );

  const { data: products = [], isLoading, isError, isPlaceholderData } = useProducts(filters);

  // Список категорій беремо з повного каталогу (без фільтрів), щоб кнопки не зникали при фільтруванні
  const { data: allProducts = [] } = useProducts();
  const categories = useMemo(
    () => [...new Set(allProducts.map((p) => p.category))].filter(Boolean).sort(),
    [allProducts],
  );

  const handleCategoryChange = (value: string) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value) next.set("category", value);
      else next.delete("category");
      return next;
    });
  };

  const handleReset = () => {
    setSearchInput("");
    setSearchParams({});
  };

  if (isLoading) {
    return (
      <div className="pb-10">
        <h1 className="text-2xl md:text-4xl font-bold mb-8 text-peach-900 tracking-tight text-center md:text-left">
          Каталог меблів
        </h1>
        <ProductGridSkeleton />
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

      <CatalogFilters
        search={searchInput}
        onSearchChange={setSearchInput}
        categories={categories}
        category={category}
        onCategoryChange={handleCategoryChange}
        onReset={handleReset}
      />

      <div className={isPlaceholderData ? "opacity-60 transition-opacity" : "transition-opacity"}>
        <ProductGrid
          products={products}
          emptyMessage={
            hasFilters
              ? "Нічого не знайдено. Спробуйте змінити пошук або категорію."
              : undefined
          }
        />
      </div>
    </div>
  );
}
