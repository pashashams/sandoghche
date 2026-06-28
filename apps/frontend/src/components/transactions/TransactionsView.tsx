"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/cn";
import { EmptyState } from "@/components/ui/States";
import { IconList } from "@/components/ui/icons";
import { TransactionRow } from "./TransactionRow";
import { ReceiptSheet } from "./ReceiptSheet";
import { transactionFilterFa } from "@/lib/labels";
import type { TransactionFilter, TransactionItem } from "@/lib/types";

type FilterKey = "ALL" | TransactionFilter;

const filterOrder: FilterKey[] = [
  "ALL",
  "DEPOSIT",
  "WITHDRAWAL",
  "BUY",
  "SELL",
  "FEE",
  "REVERSAL",
  "ADJUSTMENT",
];

const filterLabel = (k: FilterKey) => (k === "ALL" ? "همه" : transactionFilterFa[k]);

/**
 * Unified transaction timeline with canonical filters (docs 004 §B.1, §B.2).
 * Filtering is client-side over the normalized mock items; each row opens the
 * shared read-only receipt.
 */
export function TransactionsView({
  items,
  nowIso,
}: {
  items: TransactionItem[];
  nowIso: string;
}) {
  const [active, setActive] = useState<FilterKey>("ALL");
  const [selected, setSelected] = useState<TransactionItem | null>(null);

  const filtered = useMemo(
    () => (active === "ALL" ? items : items.filter((t) => t.filter === active)),
    [active, items],
  );

  return (
    <div>
      <div className="sticky top-[57px] z-20 border-b border-border bg-surface/95 backdrop-blur">
        <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 py-3">
          {filterOrder.map((k) => {
            const isActive = active === k;
            return (
              <button
                key={k}
                type="button"
                onClick={() => setActive(k)}
                aria-pressed={isActive}
                className={cn(
                  "shrink-0 rounded-full border px-3.5 py-1.5 text-caption font-medium transition-colors",
                  isActive
                    ? "border-ink bg-ink text-surface"
                    : "border-border-strong bg-surface text-ink-muted hover:bg-surface-sunken",
                )}
              >
                {filterLabel(k)}
              </button>
            );
          })}
        </div>
      </div>

      <div className="px-4 py-2">
        {items.length === 0 ? (
          <EmptyState
            icon={<IconList size={28} />}
            title="هنوز تراکنشی ندارید"
            description="با اولین خرید طلا، دفتر تراکنش شما اینجا شکل می‌گیرد."
            ctaHref="/app/buy"
            ctaLabel="شروع خرید"
            className="mt-6"
          />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<IconList size={28} />}
            title="موردی یافت نشد"
            description="در این دسته هنوز تراکنشی ثبت نشده است."
            className="mt-6"
          />
        ) : (
          <div className="divide-y divide-border">
            {filtered.map((tx) => (
              <TransactionRow key={tx.id} tx={tx} nowIso={nowIso} onOpen={setSelected} />
            ))}
          </div>
        )}
      </div>

      <ReceiptSheet tx={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
