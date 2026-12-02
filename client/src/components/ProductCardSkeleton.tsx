import Skeleton from "./Skeleton";

/** Скелетон картки товару — повторює розмітку ProductCard, щоб сторінка не «стрибала». */
export default function ProductCardSkeleton() {
  return (
    <div className="bg-white p-5 rounded-[2rem] shadow-sm border border-peach-100 flex flex-col justify-between">
      <div>
        <Skeleton className="h-56 w-full rounded-2xl mb-4" />
        <Skeleton className="h-6 w-3/4 mb-3" />
        <Skeleton className="h-5 w-1/3 mb-6" />
      </div>
      <Skeleton className="h-12 w-full rounded-2xl" />
    </div>
  );
}
