import { cn } from "@/lib/cn";
import { LinkButton } from "./Button";
import { IconAlert } from "./icons";

/**
 * Empty state — an invitation to act, not a dead end (docs 002 §5). Always pairs
 * a plain explanation with a single clear next step.
 */
export function EmptyState({
  icon,
  title,
  description,
  ctaHref,
  ctaLabel,
  className,
}: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  ctaHref?: string;
  ctaLabel?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center gap-3 rounded-lg border border-dashed border-border-strong bg-surface px-5 py-9 text-center",
        className,
      )}
    >
      {icon && <div className="text-ink-faint">{icon}</div>}
      <div>
        <p className="text-body font-semibold text-ink">{title}</p>
        {description && (
          <p className="mt-1 text-caption text-ink-muted">{description}</p>
        )}
      </div>
      {ctaHref && ctaLabel && (
        <LinkButton href={ctaHref} variant="gold" size="md">
          {ctaLabel}
        </LinkButton>
      )}
    </div>
  );
}

/**
 * Error state — explains what failed and offers a retry. Never shows a raw
 * stack/code; the message comes from the canonical error map (docs 002 §5).
 * A stale price is NOT an error (docs 004 §A.5) — don't use this for that.
 */
export function ErrorState({
  message,
  onRetry,
  className,
}: {
  message: string;
  onRetry?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center gap-3 rounded-lg border border-debit-bg bg-debit-bg/60 px-5 py-8 text-center",
        className,
      )}
    >
      <span className="text-debit">
        <IconAlert size={28} />
      </span>
      <p className="text-body text-ink">{message}</p>
      {onRetry}
    </div>
  );
}
