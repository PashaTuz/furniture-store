import Skeleton from "./Skeleton";

/** Скелетон сторінки товару — повторює макет Product (фото зліва, інформація справа). */
export default function ProductPageSkeleton() {
  return (
    <div className="max-w-5xl mx-auto p-6" role="status" aria-label="Завантаження товару">
      <Skeleton className="h-5 w-44" />
      <div className="grid md:grid-cols-2 gap-10 mt-6">
        <Skeleton className="w-full aspect-square rounded-[2rem]" />
        <div>
          <Skeleton className="h-4 w-16 mb-3" />
          <Skeleton className="h-9 w-3/4 mb-4" />
          <Skeleton className="h-8 w-40 mb-6" />
          <Skeleton className="h-4 w-full mb-2" />
          <Skeleton className="h-4 w-full mb-2" />
          <Skeleton className="h-4 w-2/3 mb-8" />
          <div className="flex gap-3 mb-8">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="w-16 h-16 rounded-full" />
            ))}
          </div>
          <Skeleton className="h-16 w-full mb-3" />
          <Skeleton className="h-16 w-full" />
        </div>
      </div>
    </div>
  );
}
