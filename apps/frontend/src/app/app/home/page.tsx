import { AppHeader } from "@/components/layout/Headers";
import { Card, CardHeader } from "@/components/ui/Card";
import { IconAlert } from "@/components/ui/icons";
import { PortfolioCard } from "@/components/dashboard/PortfolioCard";
import { PriceStrip } from "@/components/dashboard/PriceStrip";
import { CtaRow } from "@/components/dashboard/CtaRow";
import { GoldBalanceCard, RialWalletCard } from "@/components/dashboard/BalancesCards";
import { PendingStrip } from "@/components/dashboard/PendingStrip";
import { LastOrderCard } from "@/components/dashboard/LastOrderCard";
import { RecentActivity } from "@/components/dashboard/RecentActivity";
import { TransactionList } from "@/components/transactions/TransactionList";
import { TrustFooter } from "@/components/dashboard/TrustFooter";
import { EmptyState } from "@/components/ui/States";
import { getDashboardData, MOCK_NOW } from "@/lib/mock";
import { estimatedAssetValueRial, portfolioValueRial } from "@/lib/portfolio";

/**
 * Customer financial dashboard (docs/product/004-financial-dashboard-spec.md §A).
 * Server component reading the mock dashboard payload. P3 is mock-only — no real
 * BFF/Frappe call happens here; P4+ swaps `getDashboardData()` for a BFF read.
 */
export default function HomePage() {
  const d = getDashboardData();
  const gramScale = d.asset.gramUnitScale;

  const goldValueRial = estimatedAssetValueRial(
    d.assetBalance,
    d.price.sellPerGramRial,
    gramScale,
  );
  const portfolioRial = portfolioValueRial(
    d.wallet.derivedRial,
    d.assetBalance,
    d.price,
    gramScale,
  );

  return (
    <div>
      <AppHeader
        name={d.customerName}
        kyc={d.kyc}
        notificationCount={d.pendingDeposits.length + d.failedActivity.length}
      />

      <div className="space-y-3 px-4 pt-1">
        {d.isNewCustomer ? (
          <EmptyState
            title="به صندوقچه خوش آمدید"
            description="برای شروع، کیف پول خود را شارژ کنید و اولین خرید طلا را انجام دهید."
            ctaHref="/app/wallet"
            ctaLabel="شارژ کیف پول"
          />
        ) : (
          <PortfolioCard
            portfolioRial={portfolioRial}
            walletRial={d.wallet.derivedRial}
            goldValueRial={goldValueRial}
          />
        )}

        <PriceStrip price={d.price} />

        <CtaRow
          kyc={d.kyc}
          risk={d.risk}
          asset={d.asset}
          spendableRial={d.wallet.spendableRial}
          spendableGoldBase={d.assetBalance.spendableBase}
          bankVerified
        />

        <RialWalletCard wallet={d.wallet} />
        <GoldBalanceCard
          asset={d.asset}
          balance={d.assetBalance}
          estimatedValueRial={goldValueRial}
        />

        <PendingStrip
          ordersCount={d.pendingOrders.length}
          depositsCount={d.pendingDeposits.length}
          withdrawalsCount={d.pendingWithdrawals.length}
        />

        {d.lastSettledOrder && (
          <LastOrderCard order={d.lastSettledOrder} gramScale={gramScale} nowIso={MOCK_NOW} />
        )}

        <RecentActivity transactions={d.recentTransactions} nowIso={MOCK_NOW} />

        {d.failedActivity.length > 0 && (
          <Card>
            <CardHeader
              title={
                <span className="flex items-center gap-1.5">
                  <IconAlert size={18} className="text-warn" />
                  نیازمند توجه
                </span>
              }
            />
            <p className="mb-1 text-caption text-ink-muted">
              این موارد ناموفق یا برگشت‌خورده‌اند و موجودی شما را تغییر نداده‌اند.
            </p>
            <TransactionList items={d.failedActivity} nowIso={MOCK_NOW} />
          </Card>
        )}

        <TrustFooter />
      </div>
    </div>
  );
}
