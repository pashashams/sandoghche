import { cn } from "@/lib/cn";
import { IconCheck, IconArrowUp } from "@/components/ui/icons";

/**
 * A faithful, static rendering of the صندوقچه web-app dashboard — the hero's
 * "proof" artifact. It echoes the real app surfaces (portfolio, balances, price
 * strip, a ledger row) using the live design tokens and tabular Persian
 * numerals, so the marketing promise ("شفاف و قابل پیگیری") points at the actual
 * product rather than a stock illustration. All values are illustrative.
 */

function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full bg-surface-sunken px-2 py-0.5 text-[0.65rem] font-medium text-ink-faint">
      {children}
    </span>
  );
}

export function MarketingDashboardMock({ className }: { className?: string }) {
  return (
    <figure className={cn("w-full max-w-[20.5rem]", className)}>
      <div className="relative overflow-hidden rounded-[1.75rem] border border-border bg-surface p-4 shadow-[var(--shadow-md)]">
        {/* Top bar */}
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[0.7rem] text-ink-muted">سلام، خوش آمدید</p>
            <p className="text-body font-bold text-ink">کاربر صندوقچه</p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-credit-bg px-2 py-1 text-[0.65rem] font-semibold text-credit">
            <IconCheck size={13} />
            احراز هویت کامل
          </span>
        </div>

        {/* Portfolio card */}
        <div className="relative mt-3 overflow-hidden rounded-lg border border-border bg-surface p-4 shadow-[var(--shadow-xs)]">
          <span aria-hidden className="asset-rule absolute inset-x-0 top-0 h-[3px]" />
          <div className="flex items-center justify-between">
            <p className="text-[0.7rem] text-ink-muted">ارزش کل دارایی</p>
            <Tag>نمونه</Tag>
          </div>
          <p className="nums mt-1.5 text-numeric-xl font-extrabold text-ink" dir="ltr">
            ۱۲٬۴۸۰٬۰۰۰
            <span className="ms-1 text-body font-normal text-ink-muted">تومان</span>
          </p>
          <span className="mt-1 inline-flex items-center gap-1 text-[0.7rem] font-medium text-credit">
            <IconArrowUp size={13} />
            <span className="nums" dir="ltr">
              +۰٫۸٪
            </span>
            امروز
          </span>
        </div>

        {/* Balance tiles */}
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <div className="rounded-lg border border-border bg-surface-sunken p-3">
            <p className="text-[0.65rem] text-ink-muted">کیف پول</p>
            <p className="nums mt-1 text-body font-bold text-ink" dir="ltr">
              ۲٬۰۰۰٬۰۰۰
              <span className="ms-1 text-[0.65rem] font-normal text-ink-muted">تومان</span>
            </p>
          </div>
          <div className="relative overflow-hidden rounded-lg border border-border bg-surface-sunken p-3">
            <span aria-hidden className="asset-rule absolute inset-x-0 top-0 h-[2px]" />
            <p className="text-[0.65rem] text-ink-muted">موجودی طلا</p>
            <p className="nums mt-1 text-body font-bold text-ink" dir="ltr">
              ۳٫۰۶۰
              <span className="ms-1 text-[0.65rem] font-normal text-ink-muted">گرم</span>
            </p>
          </div>
        </div>

        {/* Price strip */}
        <div className="mt-3 flex items-center justify-between rounded-lg border border-border bg-surface px-3 py-2.5">
          <span className="text-[0.7rem] font-medium text-ink">طلای ۱۸ عیار</span>
          <div className="flex items-center gap-3 text-[0.7rem]">
            <span className="text-ink-muted">
              خرید{" "}
              <span className="nums font-semibold text-ink" dir="ltr">
                ۳٬۴۲۵٬۰۰۰
              </span>
            </span>
            <span className="text-ink-muted">
              فروش{" "}
              <span className="nums font-semibold text-ink" dir="ltr">
                ۳٬۴۰۱٬۰۰۰
              </span>
            </span>
          </div>
        </div>

        {/* Ledger row — the traceability motif */}
        <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
          <div className="flex items-center gap-2.5">
            <span className="grid size-8 place-items-center rounded-full bg-gold-50 text-gold-700">
              <IconArrowUp size={15} />
            </span>
            <div>
              <p className="text-[0.72rem] font-medium text-ink">خرید طلای ۱۸ عیار</p>
              <p className="text-[0.62rem] text-ink-faint">۱ تیر — ثبت در دفترکل</p>
            </div>
          </div>
          <span className="nums text-[0.72rem] font-bold text-credit" dir="ltr">
            +۰٫۵۰۰ گرم
          </span>
        </div>
      </div>
      <figcaption className="sr-only">
        نمونه‌ای از نمای داشبورد وب‌اپ صندوقچه؛ مقادیر صرفاً جنبهٔ نمایشی دارند.
      </figcaption>
    </figure>
  );
}
