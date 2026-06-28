"use client";

import { useState } from "react";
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
import { OnboardingCard } from "@/components/dashboard/OnboardingCard";
import { TransactionList } from "@/components/transactions/TransactionList";
import { TrustFooter } from "@/components/dashboard/TrustFooter";
import { SkeletonCard } from "@/components/ui/Skeleton";
import { ResourceGate } from "@/components/app/ResourceGate";
import { IconHome } from "@/components/ui/icons";
import { useAppResource } from "@/lib/app/useAppResource";
import { fetchDashboard } from "@/lib/app/api";
import { estimatedAssetValueRial, portfolioValueRial } from "@/lib/portfolio";
import type { DashboardData } from "@/lib/types";

/**
 * Customer financial dashboard (docs/product/004 §A). Phase 5: reads the
 * aggregate `DashboardData` from the BFF (real identity + financial bundle) with
 * loading / sign-in / error states. The presentation is unchanged from the
 * Phase 4C shell — only the data source moved behind the app-data client.
 */
export function DashboardView() {
  const resource = useAppResource(fetchDashboard);
  // Captured once for stable relative-time labels; the ready view is client-only.
  const [nowIso] = useState(() => new Date().toISOString());

  return (
    <ResourceGate
      resource={resource}
      signInTitle="برای مشاهده‌ی داشبورد وارد شوید"
      signInDescription="پس از ورود با کد یک‌بارمصرف، دارایی‌ها و فعالیت حساب شما اینجا نمایش داده می‌شود."
      signInIcon={<IconHome size={30} />}
      errorMessage="دریافت اطلاعات داشبورد ناموفق بود."
      loading={
        <>
          <SkeletonCard lines={2} />
          <SkeletonCard lines={1} />
          <SkeletonCard lines={3} />
        </>
      }
    >
      {(d) => <Dashboard data={d} nowIso={nowIso} />}
    </ResourceGate>
  );
}

function Dashboard({ data: d, nowIso }: { data: DashboardData; nowIso: string }) {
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

  // Onboarding progress derived from real dashboard signals.
  const onboarding = {
    kycVerified: d.kyc.status === "VERIFIED",
    hasWallet: d.wallet.derivedRial > 0,
    hasOrders: d.lastSettledOrder != null || d.pendingOrders.length > 0,
    hasAssets: d.assetBalance.spendableBase > 0,
  };

  return (
    <div>
      <AppHeader
        name={d.customerName}
        kyc={d.kyc}
        notificationCount={d.pendingDeposits.length + d.failedActivity.length}
      />

      <div className="space-y-3 px-4 pt-1">
        {d.isNewCustomer ? (
          <OnboardingCard {...onboarding} />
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
          bankVerified={d.kyc.tier === "T2"}
        />

        {!d.isNewCustomer && <OnboardingCard {...onboarding} />}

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
          <LastOrderCard order={d.lastSettledOrder} gramScale={gramScale} nowIso={nowIso} />
        )}

        <RecentActivity transactions={d.recentTransactions} nowIso={nowIso} />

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
            <TransactionList items={d.failedActivity} nowIso={nowIso} />
          </Card>
        )}

        <TrustFooter />
      </div>
    </div>
  );
}
