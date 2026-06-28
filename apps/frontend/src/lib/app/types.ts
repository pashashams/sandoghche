/**
 * App data contracts (Phase 5). View models exchanged across the BFF boundary
 * for the authenticated app surfaces. These reuse the canonical domain types in
 * `@/lib/types`; this module only adds the small *page-shaped* bundles and
 * wallet mutation payloads the app data client and BFF routes pass around.
 */

import type {
  AssetBalance,
  AssetProduct,
  DashboardData,
  PaymentGatewayTransaction,
  PriceQuote,
  TransactionItem,
  WalletSummary,
  WithdrawalRequest,
} from "@/lib/types";

/** Rial wallet page bundle (`/app/wallet`). */
export interface WalletPageData {
  wallet: WalletSummary;
  deposits: PaymentGatewayTransaction[];
  withdrawals: WithdrawalRequest[];
}

export interface WalletDepositInput {
  amountRial: number;
  idempotencyKey?: string;
}

export interface WalletDepositVerifyInput {
  paymentName: string;
  expectedAmountRial?: number;
}

export interface WalletWithdrawalInput {
  amountRial: number;
  bankAccount?: string;
  idempotencyKey?: string;
}

export type WalletDepositResult = PaymentGatewayTransaction;
export type WalletWithdrawalResult = WithdrawalRequest;

/** Gold assets page bundle (`/app/assets`). */
export interface AssetsPageData {
  asset: AssetProduct;
  balance: AssetBalance;
  price: PriceQuote;
  /** Buy/sell history for this asset (filtered ledger view). */
  history: TransactionItem[];
}

/** Re-export the aggregate dashboard payload for app-layer consumers. */
export type { DashboardData };
