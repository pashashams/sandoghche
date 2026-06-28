import type {
  DashboardData,
  PaymentGatewayTransaction,
  PriceQuote,
  Quote,
  QuoteRequestKind,
  TradeOrder,
  TransactionFilter,
  TransactionItem,
  WithdrawalRequest,
} from "@/lib/types";
import type { AssetsPageData, WalletPageData } from "@/lib/app/types";
import type { KycStatusView, ProfileView } from "./identityTypes";

/**
 * The app DATA backend the BFF reads financial/app surfaces from (Phase 5).
 * Mirrors the identity backend pattern (mock | frappe), selected by env so the
 * frontend contract never changes:
 *
 *  - mock   — dev/sandbox default. Reflects the *real* customer's KYC progress:
 *             a verified customer sees the demo portfolio, an unverified/new one
 *             sees honest empty/zero states. No financial behavior is faked.
 *  - frappe — the real boundary. Reads and P5A wallet sandbox mutations are
 *             served by Frappe services; buy/sell settlement is still absent.
 *
 * Identity (profile, KYC, sessions) is NOT here — it stays in the identity
 * backend; the dashboard composes the two.
 */

/** Resolved identity the dashboard is assembled on top of. */
export interface DashboardIdentity {
  profile: ProfileView;
  kyc: KycStatusView;
}

/** Per-call context the BFF already knows from the session (no extra round-trip). */
export interface AppDataContext {
  /** Whether the session customer is KYC-verified (gates demo vs empty in mock). */
  verified: boolean;
}

/** BUY quote request as the BFF passes it to the data backend. */
export interface BuyQuoteRequest {
  assetCode?: string;
  requestedKind: QuoteRequestKind;
  /** Integer amount: rial when FIAT, µg when ASSET. */
  amount: number;
  idempotencyKey?: string;
}

export interface DepositStartRequest {
  amountRial: number;
  idempotencyKey?: string;
}

export interface DepositVerifyRequest {
  paymentName: string;
  expectedAmountRial?: number;
}

export interface WithdrawalRequestInput {
  amountRial: number;
  bankAccount?: string;
  idempotencyKey?: string;
}

export interface AppDataBackend {
  getDashboard(
    actor: string,
    identity: DashboardIdentity,
    ctx: AppDataContext,
  ): Promise<DashboardData>;
  getWallet(actor: string, ctx: AppDataContext): Promise<WalletPageData>;
  getAssets(actor: string, ctx: AppDataContext): Promise<AssetsPageData>;
  getOrders(actor: string, ctx: AppDataContext): Promise<TradeOrder[]>;
  getTransactions(
    actor: string,
    ctx: AppDataContext,
    filter?: TransactionFilter,
  ): Promise<TransactionItem[]>;
  getPrice(): Promise<PriceQuote>;
  /** Create a locked BUY quote (pre-invoice). Never creates an order. */
  createBuyQuote(actor: string, input: BuyQuoteRequest, ctx: AppDataContext): Promise<Quote>;
  /** Read one of the actor's own quotes. */
  getQuote(actor: string, quoteId: string, ctx: AppDataContext): Promise<Quote>;
  /** Cancel one of the actor's own ACTIVE quotes. */
  cancelQuote(actor: string, quoteId: string, ctx: AppDataContext): Promise<Quote>;
  initiateDeposit(
    actor: string,
    input: DepositStartRequest,
    ctx: AppDataContext,
  ): Promise<PaymentGatewayTransaction>;
  verifyDeposit(
    actor: string,
    input: DepositVerifyRequest,
    ctx: AppDataContext,
  ): Promise<PaymentGatewayTransaction>;
  requestWithdrawal(
    actor: string,
    input: WithdrawalRequestInput,
    ctx: AppDataContext,
  ): Promise<WithdrawalRequest>;
}

/** Real financial data only when Frappe is enabled AND mock data is turned off. */
function frappeDataEnabled(): boolean {
  return (
    process.env.IDENTITY_BACKEND === "frappe" &&
    !!process.env.FRAPPE_BASE_URL &&
    process.env.NEXT_PUBLIC_USE_MOCK_DATA === "false"
  );
}

let cached: AppDataBackend | null = null;

export async function getAppDataBackend(): Promise<AppDataBackend> {
  if (cached) return cached;
  if (frappeDataEnabled()) {
    cached = (await import("./frappeAppDataBackend")).frappeAppDataBackend;
  } else {
    cached = (await import("./mockAppDataBackend")).mockAppDataBackend;
  }
  return cached;
}

export function appDataModeLabel(): "frappe" | "mock" {
  return frappeDataEnabled() ? "frappe" : "mock";
}
