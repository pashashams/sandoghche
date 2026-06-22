"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Money } from "@/components/ui/Money";
import { PriceFreshnessRing } from "@/components/ui/PriceFreshnessRing";
import { IconCoins } from "@/components/ui/icons";
import { useToast } from "@/components/ui/Toast";
import type { PriceQuote } from "@/lib/types";

/**
 * Price strip (docs 004 §A.1, Card 2): live buy/sell per gram with the
 * freshness ring (signature). This is a display tick, NOT a settlement quote —
 * the actual lock happens on the buy/sell flow. Refreshing re-arms the ring.
 */
export function PriceStrip({ price }: { price: PriceQuote }) {
  const toast = useToast();
  const [nonce, setNonce] = useState(0);

  return (
    <Card className="px-3">
      <div className="flex items-center justify-between gap-1">
        <div className="flex-1 text-center">
          <p className="text-caption text-ink-muted">قیمت خرید (هر گرم)</p>
          <Money rial={price.buyPerGramRial} size="md" className="mt-1 font-bold" />
        </div>

        <div className="shrink-0 px-1">
          <PriceFreshnessRing
            key={nonce}
            ttlSeconds={price.ttlSeconds}
            onRefresh={() => {
              setNonce((n) => n + 1);
              toast.show("قیمت به‌روزرسانی شد", "info");
            }}
          >
            <span className="flex flex-col items-center text-gold-700">
              <IconCoins size={22} />
              <span className="mt-0.5 text-[0.65rem] font-medium text-ink-muted">۱۸ عیار</span>
            </span>
          </PriceFreshnessRing>
        </div>

        <div className="flex-1 text-center">
          <p className="text-caption text-ink-muted">قیمت فروش (هر گرم)</p>
          <Money rial={price.sellPerGramRial} size="md" className="mt-1 font-bold" />
        </div>
      </div>
    </Card>
  );
}
