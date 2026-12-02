interface SkeletonProps {
  className?: string;
}

/**
 * Базовий «скелетон»: сірий (персиковий) блок, що пульсує.
 * Розмір і форму задаємо через className.
 */
export default function Skeleton({ className = "" }: SkeletonProps) {
  return <div aria-hidden="true" className={`animate-pulse bg-peach-100 rounded-xl ${className}`} />;
}
