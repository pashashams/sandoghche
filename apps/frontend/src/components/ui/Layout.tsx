import { cn } from "@/lib/cn";

/** A labelled key/value row used in cards and receipts. Value is right-aligned. */
export function DataRow({
  label,
  value,
  emphasis = false,
  className,
}: {
  label: React.ReactNode;
  value: React.ReactNode;
  emphasis?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 py-2",
        emphasis && "font-semibold",
        className,
      )}
    >
      <span className={cn("text-caption", emphasis ? "text-ink" : "text-ink-muted")}>
        {label}
      </span>
      <span className="text-body text-ink">{value}</span>
    </div>
  );
}

export function Divider({ className }: { className?: string }) {
  return <hr className={cn("border-0 border-t border-border", className)} />;
}

/** Section heading for sub-pages. */
export function SectionTitle({
  children,
  action,
  className,
}: {
  children: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center justify-between gap-2", className)}>
      <h2 className="text-h2 font-semibold text-ink">{children}</h2>
      {action}
    </div>
  );
}

/** A quiet trust/disclaimer note line (docs 004 §A.4). */
export function TrustNote({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex items-start gap-1.5 text-caption leading-relaxed text-ink-muted">
      <span aria-hidden className="mt-1.5 size-1 shrink-0 rounded-full bg-gold-400" />
      <span>{children}</span>
    </p>
  );
}
