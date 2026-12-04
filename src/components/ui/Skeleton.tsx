interface SkeletonProps {
  className?: string;
}

/** Агуулга ачаалж байх үеийн саарал орлуулагч. Хэмжээг className-аар өгнө. */
export function Skeleton({ className = '' }: SkeletonProps) {
  return <div className={`animate-pulse rounded-md bg-surface-2 ${className}`} aria-hidden />;
}
