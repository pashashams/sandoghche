import { cn } from "@/lib/cn";
import { MOCK_PRICE_PAIR_TOMAN, METAL_LABEL, formatToman, type Metal } from "@/lib/marketing/prices";

function PriceRow({ metal }: { metal: Metal }) {
  const pair = MOCK_PRICE_PAIR_TOMAN[metal];
  return (
    <div className="flex items-center justify-between py-2.5">
      <span className="flex items-center gap-2 text-body font-medium text-ink">
        <span
          aria-hidden
          className={cn(
            "h-6 w-1 rounded-full",
            metal === "gold" ? "asset-rule" : "silver-rule",
          )}
        />
        {METAL_LABEL[metal]}
      </span>
      <div className="flex items-center gap-4">
        <span className="text-caption text-ink-muted">
          خرید{" "}
          <bdi className="nums font-semibold text-ink" dir="ltr">
            {formatToman(pair.buy)}
          </bdi>
        </span>
        <span className="text-caption text-ink-muted">
          فروش{" "}
          <bdi className="nums font-semibold text-ink" dir="ltr">
            {formatToman(pair.sell)}
          </bdi>
        </span>
      </div>
    </div>
  );
}

/** Live-style price preview (static illustrative values). */
export function PricePreviewCard({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "rounded-lg border border-border bg-surface p-4 shadow-[var(--shadow-sm)]",
        className,
      )}
    >
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-2 text-caption font-semibold text-ink">
          <span aria-hidden className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-credit/60" />
            <span className="relative inline-flex size-2 rounded-full bg-credit" />
          </span>
          قیمت لحظه‌ای هر گرم
        </span>
        <span className="rounded-full bg-surface-sunken px-2 py-0.5 text-[0.65rem] font-medium text-ink-faint">
          نمونه
        </span>
      </div>

      <div className="mt-2 divide-y divide-border">
        <PriceRow metal="gold" />
        <PriceRow metal="silver" />
      </div>

      <p className="mt-3 text-[0.72rem] leading-5 text-ink-faint">
        نمایشی — قیمت نهایی هنگام ثبت سفارش در وب‌اپ تعیین می‌شود.
      </p>
    </div>
  );
}
