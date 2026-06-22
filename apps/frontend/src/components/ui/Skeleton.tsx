import { cn } from "@/lib/cn";

/**
 * Neutral loading placeholder (docs 004 §A.5). Never render a fake zero — a
 * skeleton must be visually distinct from a real «۰». Uses a subtle pulse.
 */
export function Skeleton({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "block animate-pulse rounded-md bg-surface-sunken",
        className,
      )}
    />
  );
}

/** A card-shaped skeleton group used while a dashboard card loads. */
export function SkeletonCard({ lines = 2 }: { lines?: number }) {
  return (
    <div
      className="rounded-lg border border-border bg-surface p-4"
      role="status"
      aria-label="در حال بارگذاری"
    >
      <Skeleton className="h-3.5 w-24" />
      <Skeleton className="mt-3 h-7 w-40" />
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton key={i} className="mt-2.5 h-3 w-full" />
      ))}
    </div>
  );
}
