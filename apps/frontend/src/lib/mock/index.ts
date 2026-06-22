/**
 * Mock data layer — the ONLY data source in P3. No real backend, payment, auth,
 * or ledger mutation happens anywhere in this app. P4+ will replace these reads
 * with BFF calls (Browser → Next.js BFF → Frappe), keeping the same view models.
 */

import type { DashboardData, RiskFlagSummary } from "@/lib/types";
import { mockAsset } from "./asset";
import { mockKyc } from "./kyc";
import { mockLastSettledOrder, mockPendingOrders } from "./orders";
import { mockPendingDeposits } from "./payments";
import { mockPriceQuote } from "./price";
import { mockFailedActivity, mockRecentTransactions } from "./transactions";
import { mockAssetBalance, mockWallet } from "./wallet";
import { mockPendingWithdrawals } from "./withdrawals";

export * from "./constants";
export * from "./asset";
export * from "./price";
export * from "./wallet";
export * from "./kyc";
export * from "./orders";
export * from "./payments";
export * from "./withdrawals";
export * from "./transactions";
export * from "./profile";

const mockRisk: RiskFlagSummary = { blocked: false, severity: null };

/** Aggregate payload for /app/home. Mirrors what the BFF dashboard read returns. */
export function getDashboardData(): DashboardData {
  return {
    customerName: "سارا",
    kyc: mockKyc,
    asset: mockAsset,
    wallet: mockWallet,
    assetBalance: mockAssetBalance,
    price: mockPriceQuote,
    risk: mockRisk,
    pendingOrders: mockPendingOrders,
    pendingDeposits: mockPendingDeposits,
    pendingWithdrawals: mockPendingWithdrawals,
    recentTransactions: mockRecentTransactions,
    lastSettledOrder: mockLastSettledOrder,
    failedActivity: mockFailedActivity,
    isNewCustomer: false,
  };
}
