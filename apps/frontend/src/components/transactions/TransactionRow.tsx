import { cn } from "@/lib/cn";
import { StatusBadge } from "@/components/ui/Badge";
import { AssetAmount, SignedMoney } from "@/components/ui/Money";
import {
  IconArrowDown,
  IconArrowUp,
  IconCoins,
  IconDoc,
  IconRefresh,
} from "@/components/ui/icons";
import { formatRelativeTime } from "@/lib/format";
import { GRAM_IN_BASE, type TransactionFilter, type TransactionItem } from "@/lib/types";
import { Hideable } from "@/components/layout/BalanceVisibility";

const iconFor: Record<TransactionFilter, (p: { size?: number }) => React.ReactNode> = {
  DEPOSIT: IconArrowDown,
  WITHDRAWAL: IconArrowUp,
  BUY: IconCoins,
  SELL: IconCoins,
  FEE: IconDoc,
  REVERSAL: IconRefresh,
  ADJUSTMENT: IconDoc,
};

// Neutral icon chrome; the +/− amount color carries credit/debit meaning.
const iconWrap: Record<TransactionFilter, string> = {
  DEPOSIT: "bg-credit-bg text-credit",
  WITHDRAWAL: "bg-neutral-bg text-ink-muted",
  BUY: "bg-gold-50 text-gold-700",
  SELL: "bg-gold-50 text-gold-700",
  FEE: "bg-neutral-bg text-ink-muted",
  REVERSAL: "bg-debit-bg text-debit",
  ADJUSTMENT: "bg-info-bg text-info",
};

export function TransactionRow({
  tx,
  nowIso,
  onOpen,
}: {
  tx: TransactionItem;
  nowIso: string;
  onOpen?: (tx: TransactionItem) => void;
}) {
  const Icon = iconFor[tx.filter];
  const content = (
    <>
      <span className={cn("grid size-10 shrink-0 place-items-center rounded-full", iconWrap[tx.filter])}>
        <Icon size={20} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center justify-between gap-2">
          <span className="truncate text-body font-medium text-ink">{tx.titleFa}</span>
          <Hideable>
            {tx.amountKind === "RIAL" ? (
              <SignedMoney rial={tx.signedAmount} size="md" />
            ) : (
              <AssetAmount
                base={tx.signedAmount}
                gramScale={GRAM_IN_BASE}
                tone={tx.signedAmount >= 0 ? "credit" : "debit"}
              />
            )}
          </Hideable>
        </span>
        <span className="mt-1 flex items-center justify-between gap-2">
          <span className="text-caption text-ink-faint">{formatRelativeTime(tx.occurredAt, nowIso)}</span>
          <StatusBadge status={tx.status} />
        </span>
      </span>
    </>
  );

  if (onOpen && tx.hasReceipt) {
    return (
      <button
        type="button"
        onClick={() => onOpen(tx)}
        className="flex w-full items-center gap-3 rounded-md py-2.5 text-right hover:bg-surface-sunken"
      >
        {content}
      </button>
    );
  }
  return <div className="flex items-center gap-3 py-2.5">{content}</div>;
}
