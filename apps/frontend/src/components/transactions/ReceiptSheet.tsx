"use client";

import { BottomSheet } from "@/components/ui/BottomSheet";
import { StatusBadge } from "@/components/ui/Badge";
import { AssetAmount, SignedMoney } from "@/components/ui/Money";
import { DataRow, Divider } from "@/components/ui/Layout";
import { entryTypeFa } from "@/lib/labels";
import { formatDateTimeFa, toPersianDigits } from "@/lib/format";
import { GRAM_IN_BASE, type TransactionItem } from "@/lib/types";

/**
 * Read-only receipt (docs 004 §B.4). Shows the header summary plus the expandable
 * ledger legs (FIAT/FEE/ASSET) for full transparency. Mock-only data.
 */
export function ReceiptSheet({
  tx,
  onClose,
}: {
  tx: TransactionItem | null;
  onClose: () => void;
}) {
  return (
    <BottomSheet open={tx !== null} onClose={onClose} title="رسید تراکنش">
      {tx && (
        <div>
          <div className="flex items-center justify-between gap-2">
            <p className="text-h2 font-semibold text-ink">{tx.titleFa}</p>
            <StatusBadge status={tx.status} />
          </div>
          <div className="mt-1.5">
            {tx.amountKind === "RIAL" ? (
              <SignedMoney rial={tx.signedAmount} size="lg" />
            ) : (
              <AssetAmount
                base={tx.signedAmount}
                gramScale={GRAM_IN_BASE}
                size="lg"
                tone={tx.signedAmount >= 0 ? "credit" : "debit"}
              />
            )}
          </div>

          <div className="mt-3 rounded-md bg-surface-sunken px-3">
            <DataRow label="شناسه مرجع" value={<span className="nums" dir="ltr">{tx.referenceId}</span>} />
            <Divider />
            <DataRow label="زمان" value={formatDateTimeFa(tx.occurredAt)} />
            {tx.reversalOf && (
              <>
                <Divider />
                <DataRow
                  label="اصلاح تراکنش"
                  value={<span className="nums" dir="ltr">{tx.reversalOf}</span>}
                />
              </>
            )}
          </div>

          {tx.legs && tx.legs.length > 0 && (
            <div className="mt-4">
              <p className="mb-1.5 text-caption font-medium text-ink-muted">
                ردیف‌های دفتر تراکنش
              </p>
              <ul className="rounded-md border border-border">
                {tx.legs.map((leg, i) => (
                  <li
                    key={leg.referenceKey}
                    className={i > 0 ? "border-t border-border" : undefined}
                  >
                    <div className="flex items-center justify-between gap-2 px-3 py-2.5">
                      <div className="min-w-0">
                        <p className="truncate text-body text-ink">{entryTypeFa[leg.entryType]}</p>
                        <p className="nums truncate text-[0.7rem] text-ink-faint" dir="ltr">
                          {leg.referenceKey}
                        </p>
                      </div>
                      {leg.kind === "ASSET" ? (
                        <AssetAmount
                          base={leg.signedAmount}
                          gramScale={GRAM_IN_BASE}
                          size="sm"
                          tone={leg.signedAmount >= 0 ? "credit" : "debit"}
                        />
                      ) : (
                        <SignedMoney rial={leg.signedAmount} size="sm" />
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <p className="mt-4 text-caption text-ink-muted">
            این رسید فقط‌خواندنی است. شناسه‌ی ردیف‌های دفتر برای شفافیت نمایش داده می‌شوند؛
            مقدار صفر یعنی{" "}
            <bdi dir="ltr" className="nums">
              {toPersianDigits(0)}
            </bdi>{" "}
            تغییری در موجودی ثبت نشده است.
          </p>
        </div>
      )}
    </BottomSheet>
  );
}
