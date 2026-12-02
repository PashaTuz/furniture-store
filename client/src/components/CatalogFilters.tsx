interface CatalogFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  categories: string[];
  category: string;
  onCategoryChange: (value: string) => void;
  onReset: () => void;
}

/**
 * Панель пошуку і фільтра за категорією для каталогу.
 * Нічого не знає про запити: отримує значення і повідомляє про зміни через пропси.
 */
export default function CatalogFilters({
  search,
  onSearchChange,
  categories,
  category,
  onCategoryChange,
  onReset,
}: CatalogFiltersProps) {
  const hasFilters = search.trim() !== "" || category !== "";

  const chipBase = "px-4 py-2 rounded-full text-sm font-bold transition-colors border";
  const chipActive = "bg-peach-500 text-white border-peach-500";
  const chipIdle = "bg-white text-peach-900 border-peach-200 hover:border-peach-500";

  return (
    <div className="mb-8 space-y-4">
      <input
        type="search"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        placeholder="Пошук за назвою..."
        aria-label="Пошук за назвою"
        className="w-full md:max-w-md px-5 py-3 rounded-2xl border border-peach-200 bg-white text-peach-900 placeholder:text-peach-900/40 focus:outline-none focus:border-peach-500"
      />

      {categories.length > 0 && (
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Категорії">
          <button
            type="button"
            onClick={() => onCategoryChange("")}
            className={`${chipBase} ${category === "" ? chipActive : chipIdle}`}
          >
            Усі
          </button>
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => onCategoryChange(c)}
              className={`${chipBase} ${category === c ? chipActive : chipIdle}`}
            >
              {c}
            </button>
          ))}
          {hasFilters && (
            <button
              type="button"
              onClick={onReset}
              className="ml-2 text-sm font-bold text-peach-500 hover:underline"
            >
              Скинути
            </button>
          )}
        </div>
      )}
    </div>
  );
}
