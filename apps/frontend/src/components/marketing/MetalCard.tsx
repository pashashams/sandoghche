import { cn } from "@/lib/cn";
import { IconCheck } from "@/components/ui/icons";

type Metal = "gold" | "silver";

/**
 * A surface card crowned with the signature metal hairline — gold for طلا,
 * silver for نقره. The hairline is the brand's connective tissue, carried out of
 * the app (.asset-rule) into the public site.
 */
export function MetalCard({
  metal = "gold",
  children,
  className,
  interactive = false,
  as: Tag = "div",
}: {
  metal?: Metal;
  children: React.ReactNode;
  className?: string;
  interactive?: boolean;
  as?: "div" | "article" | "section";
}) {
  return (
    <Tag
      className={cn(
        "relative overflow-hidden rounded-lg border border-border bg-surface p-5 shadow-[var(--shadow-xs)]",
        interactive &&
          "transition-shadow duration-200 hover:shadow-[var(--shadow-md)] focus-within:shadow-[var(--shadow-md)]",
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          "absolute inset-x-0 top-0 h-[3px]",
          metal === "gold" ? "asset-rule" : "silver-rule",
        )}
      />
      {children}
    </Tag>
  );
}

/** Rounded tile that holds a section/feature icon. */
export function IconTile({
  children,
  tone = "gold",
  className,
}: {
  children: React.ReactNode;
  tone?: "gold" | "silver" | "neutral";
  className?: string;
}) {
  const toneCls =
    tone === "gold"
      ? "bg-gold-50 text-gold-700 ring-1 ring-gold-200/60"
      : tone === "silver"
        ? "bg-surface-sunken text-ink ring-1 ring-border-strong/50"
        : "bg-surface-sunken text-ink ring-1 ring-border";
  return (
    <span
      className={cn(
        "inline-grid size-11 shrink-0 place-items-center rounded-md",
        toneCls,
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Benefit/check line item for product and feature lists. */
export function Bullet({
  children,
  tone = "gold",
  className,
}: {
  children: React.ReactNode;
  tone?: "gold" | "silver";
  className?: string;
}) {
  return (
    <li className={cn("flex items-start gap-2.5 text-body text-ink", className)}>
      <IconCheck
        size={18}
        className={cn("mt-[3px] shrink-0", tone === "gold" ? "text-gold-600" : "text-ink-muted")}
      />
      <span>{children}</span>
    </li>
  );
}
