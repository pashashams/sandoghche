import { Card } from "@/components/ui/Card";
import { LinkButton } from "@/components/ui/Button";
import { AssetAmount, Money } from "@/components/ui/Money";
import { Hideable } from "@/components/layout/BalanceVisibility";
import { formatRelativeTime } from "@/lib/format";
import type { TradeOrder } from "@/lib/types";

/** Shortcut to repeat the last settled trade (docs 004 §A.2). */
export function LastOrderCard({
  order,
  gramScale,
  nowIso,
}: {
  order: TradeOrder;
  gramScale: number;
  nowIso: string;
}) {
  const isBuy = order.side === "BUY";
  return (
    <Card className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="text-caption text-ink-muted">
          آخرین معامله موفق · {formatRelativeTime(order.settledAt ?? order.createdAt, nowIso)}
        </p>
        <div className="mt-1 flex items-baseline gap-2">
          <span className="text-body font-semibold text-ink">
            {isBuy ? "خرید طلا" : "فروش طلا"}
          </span>
          <Hideable>
            <AssetAmount base={order.netAssetBase} gramScale={gramScale} size="sm" />
          </Hideable>
        </div>
        <Hideable className="mt-0.5">
          <Money rial={order.grossFiatRial} size="sm" tone="muted" />
        </Hideable>
      </div>
      <LinkButton href={isBuy ? "/app/buy" : "/app/sell"} variant="soft" size="sm">
        {isBuy ? "خرید مجدد" : "فروش مجدد"}
      </LinkButton>
    </Card>
  );
}
