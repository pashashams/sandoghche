"use client";

import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Badge";
import { AssetAmount, Money } from "@/components/ui/Money";
import { EmptyState } from "@/components/ui/States";
import { TrustNote } from "@/components/ui/Layout";
import { ResourceGate } from "@/components/app/ResourceGate";
import { IconList } from "@/components/ui/icons";
import { useAppResource } from "@/lib/app/useAppResource";
import { fetchOrders } from "@/lib/app/api";
import { formatDateFa } from "@/lib/format";
import { tradeOrderStatusFa, tradeOrderStatusTone } from "@/lib/labels";
import { GRAM_IN_BASE, type TradeOrder } from "@/lib/types";

/**
 * Trade order history (`/app/orders`). Phase 5 reads orders from the BFF; an
 * account with no orders shows the empty state with a CTA to start buying.
 */
export function OrdersView() {
  const resource = useAppResource(fetchOrders);

  return (
    <ResourceGate
      resource={resource}
      signInTitle="برای مشاهده‌ی سفارش‌ها وارد شوید"
      signInDescription="سفارش‌های خرید و فروش طلای شما پس از ورود نمایش داده می‌شوند."
      signInIcon={<IconList size={30} />}
      errorMessage="دریافت سفارش‌ها ناموفق بود."
    >
      {(orders) => <Orders orders={orders} />}
    </ResourceGate>
  );
}

function Orders({ orders }: { orders: TradeOrder[] }) {
  return (
    <div className="space-y-3 px-4 py-4">
      {orders.length === 0 ? (
        <EmptyState
          title="هنوز سفارشی ثبت نکرده‌اید"
          description="سفارش‌های خرید و فروش طلای شما اینجا نمایش داده می‌شوند. برای ثبت اولین سفارش، خرید را شروع کنید."
          ctaHref="/app/buy"
          ctaLabel="شروع خرید"
        />
      ) : (
        orders.map((o) => (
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
                <AssetAmount base={o.netAssetBase} gramScale={GRAM_IN_BASE} size="sm" />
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
  );
}
