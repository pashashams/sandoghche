import { SubHeader } from "@/components/layout/Headers";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Badge";
import { AssetAmount, Money } from "@/components/ui/Money";
import { EmptyState } from "@/components/ui/States";
import { TrustNote } from "@/components/ui/Layout";
import { formatDateFa } from "@/lib/format";
import { tradeOrderStatusFa, tradeOrderStatusTone } from "@/lib/labels";
import { mockAsset, mockOrders } from "@/lib/mock";

/** Trade order history (docs 002 §7 `/app/orders`). Mock-only. */
export default function OrdersPage() {
  return (
    <div>
      <SubHeader title="سفارش‌ها" subtitle="وضعیت معاملات خرید و فروش" />

      <div className="space-y-3 px-4 py-4">
        {mockOrders.length === 0 ? (
          <EmptyState
            title="هنوز سفارشی ندارید"
            description="سفارش‌های خرید و فروش شما اینجا نمایش داده می‌شوند."
            ctaHref="/app/buy"
            ctaLabel="خرید طلا"
          />
        ) : (
          mockOrders.map((o) => (
            <Card key={o.name} asset={o.side === "BUY"}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-body font-semibold text-ink">
                    {o.side === "BUY" ? "خرید طلا" : "فروش طلا"}
                  </p>
                  <p className="nums text-[0.7rem] text-ink-faint" dir="ltr">
                    {o.name}
                  </p>
                </div>
                <Chip
                  tone={tradeOrderStatusTone[o.status]}
                  title={o.status === "REVERSED" ? "این سفارش با یک ردیف معکوس اصلاح شده است" : undefined}
                >
                  {tradeOrderStatusFa[o.status]}
                </Chip>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 border-t border-border pt-2.5">
                <div>
                  <p className="text-caption text-ink-muted">مقدار طلا</p>
                  <AssetAmount base={o.netAssetBase} gramScale={mockAsset.gramUnitScale} size="sm" />
                </div>
                <div className="border-r border-border pr-2">
                  <p className="text-caption text-ink-muted">مبلغ</p>
                  <Money rial={o.grossFiatRial} size="sm" />
                </div>
              </div>

              <p className="mt-2 text-[0.7rem] text-ink-faint">
                {o.settledAt ? `تسویه: ${formatDateFa(o.settledAt)}` : `ایجاد: ${formatDateFa(o.createdAt)}`}
              </p>
            </Card>
          ))
        )}

        <TrustNote>
          سفارش «در حال تسویه» یعنی تأیید شده و در صف ثبت در دفتر تراکنش است؛ موجودی پس از تسویه نهایی می‌شود.
        </TrustNote>
      </div>
    </div>
  );
}
