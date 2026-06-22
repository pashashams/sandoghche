import { SubHeader } from "@/components/layout/Headers";
import { Card } from "@/components/ui/Card";
import { LinkButton } from "@/components/ui/Button";
import { AssetAmount, Money } from "@/components/ui/Money";
import { DataRow, Divider, SectionTitle, TrustNote } from "@/components/ui/Layout";
import { Hideable } from "@/components/layout/BalanceVisibility";
import { TransactionList } from "@/components/transactions/TransactionList";
import { EmptyState } from "@/components/ui/States";
import {
  MOCK_NOW,
  mockAsset,
  mockAssetBalance,
  mockPriceQuote,
  mockTransactions,
} from "@/lib/mock";
import { estimatedAssetValueRial } from "@/lib/portfolio";

/** Gold assets (docs 002 §7 `/app/assets`): balance, day value, history. Mock-only. */
export default function AssetsPage() {
  const value = estimatedAssetValueRial(
    mockAssetBalance,
    mockPriceQuote.sellPerGramRial,
    mockAsset.gramUnitScale,
  );
  const goldHistory = mockTransactions.filter(
    (t) => t.filter === "BUY" || t.filter === "SELL",
  );

  return (
    <div>
      <SubHeader title="دارایی طلا" subtitle={mockAsset.nameFa} />

      <div className="space-y-4 px-4 py-4">
        <Card asset className="text-center">
          <p className="text-caption text-ink-muted">موجودی {mockAsset.nameFa}</p>
          <Hideable className="mt-2 justify-center">
            <AssetAmount base={mockAssetBalance.derivedBase} gramScale={mockAsset.gramUnitScale} size="xl" />
          </Hideable>
          <div className="mt-3 rounded-md bg-surface-sunken px-3">
            <DataRow
              label="ارزش تقریبی امروز"
              value={<Hideable><Money rial={value} size="sm" /></Hideable>}
            />
            <Divider />
            <DataRow label="قیمت فروش هر گرم" value={<Money rial={mockPriceQuote.sellPerGramRial} size="sm" />} />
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
          {goldHistory.length === 0 ? (
            <EmptyState
              title="هنوز معامله‌ای ندارید"
              description="با اولین خرید، تاریخچه‌ی طلای شما اینجا نمایش داده می‌شود."
              ctaHref="/app/buy"
              ctaLabel="خرید طلا"
            />
          ) : (
            <Card padded={false} className="px-4">
              <TransactionList items={goldHistory} nowIso={MOCK_NOW} />
            </Card>
          )}
        </section>

        <TrustNote>ارزش طلا تقریبی است و تا لحظه‌ی تسویه‌ی قطعی تغییر می‌کند.</TrustNote>
      </div>
    </div>
  );
}
