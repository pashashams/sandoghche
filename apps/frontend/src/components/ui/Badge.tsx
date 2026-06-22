import { cn } from "@/lib/cn";
import {
  transactionStatusFa,
  transactionStatusTone,
  type StatusTone,
} from "@/lib/labels";
import type { TransactionStatus } from "@/lib/types";

const toneClasses: Record<StatusTone, string> = {
  credit: "bg-credit-bg text-credit",
  debit: "bg-debit-bg text-debit",
  warn: "bg-warn-bg text-warn",
  info: "bg-info-bg text-info",
  neutral: "bg-neutral-bg text-ink-muted",
};

/** A small pill. `gold` tone is allowed only for asset identity, never status. */
export function Chip({
  children,
  tone = "neutral",
  className,
  leftIcon,
  title,
}: {
  children: React.ReactNode;
  tone?: StatusTone | "gold";
  className?: string;
  leftIcon?: React.ReactNode;
  title?: string;
}) {
  return (
    <span
      title={title}
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-caption font-medium",
        tone === "gold" ? "bg-gold-50 text-gold-700" : toneClasses[tone],
        className,
      )}
    >
      {leftIcon}
      {children}
    </span>
  );
}

/** Definitive status badge for the unified timeline (docs 004 §B.3). */
export function StatusBadge({
  status,
  className,
}: {
  status: TransactionStatus;
  className?: string;
}) {
  return (
    <Chip tone={transactionStatusTone[status]} className={className}>
      {transactionStatusFa[status]}
    </Chip>
  );
}
