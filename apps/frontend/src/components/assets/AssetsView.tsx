"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { LinkButton } from "@/components/ui/Button";
import { AssetAmount, Money } from "@/components/ui/Money";
import { DataRow, Divider, SectionTitle, TrustNote } from "@/components/ui/Layout";
import { Hideable } from "@/components/layout/BalanceVisibility";
import { TransactionList } from "@/components/transactions/TransactionList";
import { EmptyState } from "@/components/ui/States";
import { ResourceGate } from "@/components/app/ResourceGate";
import { IconCoins } from "@/components/ui/icons";
import { useAppResource } from "@/lib/app/useAppResource";
import { fetchAssets } from "@/lib/app/api";
import { estimatedAssetValueRial } from "@/lib/portfolio";
import type { AssetsPageData } from "@/lib/app/types";

/**
 * Gold assets (`/app/assets`): balance, day value, trade history. Phase 5 reads
 * the bundle from the BFF; empty holdings show the Phase 4C empty state.
 */
export function AssetsView() {
  const resource = useAppResource(fetchAssets);
  const [nowIso] = useState(() => new Date().toISOString());

  return (
    <ResourceGate
      resource={resource}
      signInTitle="برای مشاهده‌ی دارایی‌ها وارد شوید"
      signInDescription="موجودی طلا و تاریخچه‌ی معاملات شما پس از ورود نمایش داده می‌شود."
      signInIcon={<IconCoins size={30} />}
      errorMessage="دریافت دارایی‌ها ناموفق بود."
    >
      {(d) => <Assets data={d} nowIso={nowIso} />}
    </ResourceGate>
  );
}

function Assets({ data, nowIso }: { data: AssetsPageData; nowIso: string }) {
  const { asset, balance, price, history } = data;
  const value = estimatedAssetValueRial(balance, price.sellPerGramRial, asset.gramUnitScale);

  return (
    <div className="space-y-4 px-4 py-4">
      <Card asset className="text-center">
        <p className="text-caption text-ink-muted">موجودی {asset.nameFa}</p>
        <Hideable className="mt-2 justify-center">
          <AssetAmount base={balance.derivedBase} gramScale={asset.gramUnitScale} size="xl" />
        </Hideable>
        <div className="mt-3 rounded-md bg-surface-sunken px-3">
          <DataRow
            label="ارزش تقریبی امروز"
            value={<Hideable><Money rial={value} size="sm" /></Hideable>}
          />
          <Divider />
          <DataRow label="قیمت فروش هر گرم" value={<Money rial={price.sellPerGramRial} size="sm" />} />
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <LinkButton href="/app/buy" variant="gold" size="md" fullWidth>
            خرید طلا
          </LinkButton>
          <LinkButton href="/app/sell" variant="outline" size="md" fullWidth>
            فروش طلا
          </LinkButton>
        </div>
      </Card>

      <section>
        <SectionTitle className="mb-2">تاریخچه‌ی معاملات طلا</SectionTitle>
        {history.length === 0 ? (
          <EmptyState
            icon={<IconCoins size={28} />}
            title="هنوز معامله‌ای ندارید"
            description="اولین خرید طلا را انجام دهید تا دارایی و تاریخچه‌ی معاملات شما اینجا شکل بگیرد."
            ctaHref="/app/buy"
            ctaLabel="شروع خرید"
          />
        ) : (
          <Card padded={false} className="px-4">
            <TransactionList items={history} nowIso={nowIso} />
          </Card>
        )}
      </section>

      <TrustNote>ارزش طلا تقریبی است و تا لحظه‌ی تسویه‌ی قطعی تغییر می‌کند.</TrustNote>
    </div>
  );
}
