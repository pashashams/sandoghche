import {
  GRAM_IN_BASE,
  type DashboardData,
  type PaymentGatewayTransaction,
  type PriceQuote,
  type Quote,
  type TradeOrder,
  type TransactionFilter,
  type TransactionItem,
  type WithdrawalRequest,
} from "@/lib/types";
import type { AssetsPageData, WalletPageData } from "@/lib/app/types";
import type {
  AppDataBackend,
  AppDataContext,
  BuyQuoteRequest,
  DashboardIdentity,
} from "./appDataBackend";
import { BackendError } from "./identityBackend";
import { firstName, kycSummary, riskFromProfile } from "./appDataShared";
import {
  mockAsset,
  mockAssetBalance,
  mockEmptyAssetBalance,
  mockEmptyWallet,
  mockFailedActivity,
  mockLastSettledOrder,
  mockOrders,
  mockPayments,
  mockPendingDeposits,
  mockPendingOrders,
  mockPendingWithdrawals,
  mockPriceQuote,
  mockRecentTransactions,
  mockTransactions,
  mockWallet,
  mockWithdrawals,
} from "@/lib/mock";

/**
 * Sandbox app-data backend (dev/demo default). It gates the demo financials on
 * the customer's REAL KYC state: a verified customer sees the rich demo
 * portfolio; an unverified/new one sees honest empty/zero states and the
 * onboarding path. This exercises both spec'd states without faking a balance
 * for a new account. State is static (per-build) — no ledger mutation happens.
 */

const GOLD_HISTORY_FILTERS: TransactionFilter[] = ["BUY", "SELL"];

// Mock quote params — mirror the backend engine so the demo preview is coherent
// (FLOOR rial→gold, ROUND_HALF_UP fee, FEE_IN for FIAT). Integer-only.
const MOCK_FEE_BPS = 50; // 0.5% — illustrative; real fee comes from a Fee Rule
const MOCK_QUOTE_TTL = 90;

function roundHalfUp(numerator: number, denom: number): number {
  return Math.floor((numerator + Math.floor(denom / 2)) / denom);
}

/**
 * Deterministic mock BUY quote. Computed in-process from the mock display price —
 * honest about being a preview (no order, no money movement). The mock backend is
 * stateless, so quotes are not persisted (getQuote/cancelQuote below say so).
 */
function computeMockBuyQuote(input: BuyQuoteRequest, ctx: AppDataContext): Quote {
  const unit = mockPriceQuote.buyPerGramRial;
  const scale = mockAsset.gramUnitScale || GRAM_IN_BASE;
  const amount = Math.max(0, Math.floor(input.amount || 0));

  let grossFiatRial: number;
  let feeRial: number;
  let netFiatRial: number;
  let assetBase: number;
  if (input.requestedKind === "ASSET") {
    assetBase = amount;
    netFiatRial = Math.ceil((assetBase * unit) / scale);
    feeRial = roundHalfUp(netFiatRial * MOCK_FEE_BPS, 10000);
    grossFiatRial = netFiatRial + feeRial;
  } else {
    grossFiatRial = amount;
    feeRial = roundHalfUp(grossFiatRial * MOCK_FEE_BPS, 10000);
    netFiatRial = Math.max(0, grossFiatRial - feeRial);
    assetBase = Math.floor((netFiatRial * scale) / unit);
  }

  const walletSpendableRial = ctx.verified ? mockWallet.spendableRial : mockEmptyWallet.spendableRial;
  const nowMs = Date.now();
  const validUntil = new Date(nowMs + MOCK_QUOTE_TTL * 1000).toISOString();

  return {
    quoteId: `SQ-MOCK-${nowMs.toString(36)}`,
    status: "ACTIVE",
    assetCode: "GOLD18",
    side: "BUY",
    requestedKind: input.requestedKind,
    requestedFiatRial: input.requestedKind === "FIAT" ? amount : 0,
    requestedAssetBase: input.requestedKind === "ASSET" ? amount : 0,
    pricePerGramRial: unit,
    grossFiatRial,
    feeRial,
    netFiatRial,
    assetBase,
    baseUnit: "µg",
    baseUnitScale: scale,
    asOf: mockPriceQuote.asOf,
    validUntil,
    ttlSeconds: MOCK_QUOTE_TTL,
    expiresInSeconds: MOCK_QUOTE_TTL,
    quoteFingerprint: `mock-${input.requestedKind}-${amount}-${unit}`,
    kycStatus: ctx.verified ? "VERIFIED" : "UNVERIFIED",
    kycRequired: !ctx.verified,
    walletSpendableRial,
    walletSufficient: walletSpendableRial >= grossFiatRial,
    canContinue: false, // P6A never enables ordering
    idempotentReplay: false,
  };
}

export const mockAppDataBackend: AppDataBackend = {
  async getDashboard(
    _actor: string,
    { profile, kyc }: DashboardIdentity,
    { verified }: AppDataContext,
  ): Promise<DashboardData> {
    const empty = !verified;
    return {
      customerName: firstName(profile.full_name),
      kyc: kycSummary(kyc),
      asset: mockAsset,
      wallet: empty ? mockEmptyWallet : mockWallet,
      assetBalance: empty ? mockEmptyAssetBalance : mockAssetBalance,
      price: mockPriceQuote,
      risk: riskFromProfile(profile),
      pendingOrders: empty ? [] : mockPendingOrders,
      pendingDeposits: empty ? [] : mockPendingDeposits,
      pendingWithdrawals: empty ? [] : mockPendingWithdrawals,
      recentTransactions: empty ? [] : mockRecentTransactions,
      lastSettledOrder: empty ? null : mockLastSettledOrder,
      failedActivity: empty ? [] : mockFailedActivity,
      isNewCustomer: empty,
    };
  },

  async getWallet(_actor: string, { verified }: AppDataContext): Promise<WalletPageData> {
    if (!verified) {
      return { wallet: mockEmptyWallet, deposits: [], withdrawals: [] };
    }
    return { wallet: mockWallet, deposits: mockPayments, withdrawals: mockWithdrawals };
  },

  async getAssets(_actor: string, { verified }: AppDataContext): Promise<AssetsPageData> {
    if (!verified) {
      return {
        asset: mockAsset,
        balance: mockEmptyAssetBalance,
        price: mockPriceQuote,
        history: [],
      };
    }
    return {
      asset: mockAsset,
      balance: mockAssetBalance,
      price: mockPriceQuote,
      history: mockTransactions.filter((t) => GOLD_HISTORY_FILTERS.includes(t.filter)),
    };
  },

  async getOrders(_actor: string, { verified }: AppDataContext): Promise<TradeOrder[]> {
    return verified ? mockOrders : [];
  },

  async getTransactions(
    _actor: string,
    { verified }: AppDataContext,
    filter?: TransactionFilter,
  ): Promise<TransactionItem[]> {
    if (!verified) return [];
    return filter ? mockTransactions.filter((t) => t.filter === filter) : mockTransactions;
  },

  async getPrice(): Promise<PriceQuote> {
    return mockPriceQuote;
  },

  async createBuyQuote(_actor, input, ctx): Promise<Quote> {
    return computeMockBuyQuote(input, ctx);
  },

  // The mock backend is stateless (no quote store), so a by-id read is honestly
  // unavailable. The real Frappe backend persists and serves these fully.
  async getQuote(): Promise<Quote> {
    throw new BackendError("NOT_FOUND");
  },

  async cancelQuote(): Promise<Quote> {
    throw new BackendError("NOT_FOUND");
  },

  async initiateDeposit(_actor, input): Promise<PaymentGatewayTransaction> {
    const suffix = input.idempotencyKey ?? Date.now().toString(36);
    return {
      name: `PG-MOCK-${suffix}`,
      status: "PENDING",
      amountRial: input.amountRial,
      gateway: "SANDBOX",
      createdAt: new Date().toISOString(),
      referenceId: `mock-${suffix}`,
      paymentUrl: `sandbox://payment/mock-${suffix}`,
    };
  },

  async verifyDeposit(_actor, input): Promise<PaymentGatewayTransaction> {
    return {
      name: input.paymentName,
      status: "SUCCEEDED",
      amountRial: input.expectedAmountRial ?? 0,
      gateway: "SANDBOX",
      createdAt: new Date().toISOString(),
      referenceId: `mock-ref-${Date.now().toString(36)}`,
      paymentUrl: null,
    };
  },

  async requestWithdrawal(_actor, input): Promise<WithdrawalRequest> {
    const suffix = input.idempotencyKey ?? Date.now().toString(36);
    return {
      name: `WR-MOCK-${suffix}`,
      status: "REQUESTED",
      amountRial: input.amountRial,
      bankMasked: "IR••••••••••••••••0000",
      createdAt: new Date().toISOString(),
    };
  },
};
