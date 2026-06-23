import { cn } from "@/lib/cn";

/**
 * Surface card. `asset` adds the signature gold hairline along the top edge that
 * marks a gold-related surface (docs 002 §4). Keep boldness to that one rule.
 */
export function Card({
  children,
  className,
  asset = false,
  padded = true,
  as: Tag = "section",
}: {
  children: React.ReactNode;
  className?: string;
  asset?: boolean;
  padded?: boolean;
  as?: "section" | "div" | "article";
}) {
  return (
    <Tag
      className={cn(
        "relative overflow-hidden rounded-lg bg-surface border border-border shadow-[var(--shadow-xs)]",
        padded && "p-4",
        className,
      )}
    >
      {asset && (
        <span
          aria-hidden
          className="asset-rule absolute inset-x-0 top-0 h-[3px]"
        />
      )}
      {children}
    </Tag>
  );
}

export function CardHeader({
  title,
  action,
  className,
}: {
  title: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mb-3 flex items-center justify-between gap-2", className)}>
      <h2 className="text-h2 font-semibold text-ink">{title}</h2>
      {action}
    </div>
  );
}
