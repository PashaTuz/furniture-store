import ProductCardSkeleton from "./ProductCardSkeleton";

interface ProductGridSkeletonProps {
  count?: number;
}

/** Скелетон сітки товарів (така сама сітка, як у ProductGrid). */
export default function ProductGridSkeleton({ count = 4 }: ProductGridSkeletonProps) {
  return (
    <div role="status" aria-label="Завантаження товарів">
      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {Array.from({ length: count }, (_, i) => (
          <li key={i}>
            <ProductCardSkeleton />
          </li>
        ))}
      </ul>
    </div>
  );
}
