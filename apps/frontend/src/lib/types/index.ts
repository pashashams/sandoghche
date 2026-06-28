/**
 * Frontend domain models — aligned 1:1 with the canonical backend concepts in
 * docs/architecture/000-foundation-contract-v1.1.md. Every enum value here is
 * canonical; any divergence is a defect (see docs/product/004 §0).
 *
 * IMPORTANT: money and asset amounts are ALWAYS integers in their base unit.
 *  - Fiat:  integer Rial (RialAmount). Display may divide by 10 → Toman.
 *  - Asset: integer micro-gram µg (AssetBaseAmount). GRAM_IN_BASE = 1_000_000.
 * No floats are ever used for value; formatting is a presentation concern only.
 */

/** Integer Rial. Never a float. */
export type RialAmount = number;
/** Integer micro-gram (µg) — the GOLD18 base unit. Never a float. */
export type AssetBaseAmount = number;
/** ISO-8601 timestamp string. */
export type IsoDateTime = string;

export const GRAM_IN_BASE = 1_000_000 as const;

// ─── Asset Product ───────────────────────────────────────────────────────────

export type AssetCode = "GOLD18";

export interface AssetProduct {
  assetCode: AssetCode;
  /** Canonical display name, e.g. «طلای آب‌شده ۱۸ عیار». */
  nameFa: string;
  /** Base unit symbol of the stored integer amount. */
  baseUnit: "µg";
  /** µg per gram. Conversion uses this scale only — no hard-coded constants. */
  gramUnitScale: number;
  isTradable: boolean;
}

// ─── Price ───────────────────────────────────────────────────────────────────

export type PriceSide = "BUY" | "SELL";
export type PriceSnapshotStatus = "ACTIVE" | "EXPIRED" | "CONSUMED";

/** A frozen, lockable quote for a single settlement (price engine §003). */
export interface PriceSnapshot {
  /** Opaque lock token; the canonical value never reaches the browser raw. */
  lockToken: string;
  assetCode: AssetCode;
  side: PriceSide;
  /** Integer Rial per gram (already FLOOR/CEIL-adjusted by the engine). */
  pricePerGramRial: RialAmount;
  createdAt: IsoDateTime;
  expiresAt: IsoDateTime;
  status: PriceSnapshotStatus;
}

/** Display-only current price strip (presentation tick, not a settlement quote). */
export interface PriceQuote {
  assetCode: AssetCode;
  buyPerGramRial: RialAmount;
  sellPerGramRial: RialAmount;
  /** Last engine tick time. */
  asOf: IsoDateTime;
  /** TTL in seconds for the displayed tick (System Config). */
  ttlSeconds: number;
}

// ─── Quote / pre-invoice (price engine §003, Phase 6A) ───────────────────────
//
// A `Quote` is a backend-locked BUY pre-invoice («پیش‌فاکتور»): a deterministic,
// short-lived snapshot of price + fee + quantity. It is DISTINCT from the
// display-only `PriceQuote` (no expiry, rough market info) and from the
// settlement-grade `PriceSnapshot` (immutable, consumed by an order at
// settlement). In Phase 6A a quote NEVER becomes an order — `canContinue` is
// always false; ordering/payment is a later phase.

export type QuoteRequestKind = "FIAT" | "ASSET";
export type QuoteStatus = "ACTIVE" | "EXPIRED" | "CANCELLED" | "USED";

export interface Quote {
  quoteId: string;
  status: QuoteStatus;
  assetCode: AssetCode;
  side: PriceSide;
  requestedKind: QuoteRequestKind;
  /** What the customer entered: rial (FIAT) or µg (ASSET). The other is 0. */
  requestedFiatRial: RialAmount;
  requestedAssetBase: AssetBaseAmount;
  /** Locked directional BUY unit price (rial per gram). */
  pricePerGramRial: RialAmount;
  /** Total rial the customer would pay. */
  grossFiatRial: RialAmount;
  feeRial: RialAmount;
  /** Rial actually converted to gold (gross − fee for FIAT). */
  netFiatRial: RialAmount;
  /** Locked gold quantity in base unit (µg). */
  assetBase: AssetBaseAmount;
  baseUnit: string;
  baseUnitScale: number;
  asOf: IsoDateTime | null;
  validUntil: IsoDateTime | null;
  ttlSeconds: number;
  /** Server-computed seconds remaining at issue time (UI runs its own countdown). */
  expiresInSeconds: number;
  /** Tamper-evident provenance stamp. */
  quoteFingerprint: string;
  // Readiness (data, not error-gating: a preview is always allowed).
  kycStatus: KycStatusValue;
  kycRequired: boolean;
  walletSpendableRial: RialAmount;
  walletSufficient: boolean;
  /** Always false in Phase 6A — placing an order is a later phase. */
  canContinue: boolean;
  idempotentReplay: boolean;
}

/** Input for creating a BUY quote (Browser → BFF). */
export interface CreateBuyQuoteInput {
  assetCode?: AssetCode;
  requestedKind: QuoteRequestKind;
  /** Integer amount: rial when FIAT, µg when ASSET. Never a float. */
  amount: number;
  /** Optional: a repeat with the same key returns the same active quote. */
  idempotencyKey?: string;
}

// ─── KYC ─────────────────────────────────────────────────────────────────────

export type KycStatusValue =
  | "UNVERIFIED"
  | "PENDING"
  | "VERIFIED"
  | "REJECTED"
  | "SUSPENDED";

export type KycTier = "T0" | "T1" | "T2";

export interface KycStatus {
  status: KycStatusValue;
  tier: KycTier;
}

// ─── Wallet & balances (always derived from the ledger, I-2) ─────────────────

export interface WalletSummary {
  /** SUM(signed_amount) over the Fiat Wallet Ledger. */
  derivedRial: RialAmount;
  /** derived − (active CONFIRMED reservations + WITHDRAWAL_HOLD) — I-16. */
  spendableRial: RialAmount;
}

export interface AssetBalance {
  assetCode: AssetCode;
  /** SUM(signed_amount) over the Asset Ledger, in base unit (µg). */
  derivedBase: AssetBaseAmount;
  /** Spendable asset (derived − active sell reservations). */
  spendableBase: AssetBaseAmount;
}

// ─── Trade Order (F-1) ───────────────────────────────────────────────────────

export type TradeOrderStatus =
  | "DRAFT"
  | "PRICE_LOCKED"
  | "CONFIRMED"
  | "SETTLED"
  | "FAILED"
  | "CANCELLED"
  | "REVERSED";

export type LedgerKind = "FIAT" | "ASSET";

export type EntryType =
  | "DEPOSIT"
  | "WITHDRAWAL"
  | "WITHDRAWAL_HOLD"
  | "TRADE_BUY_DEBIT"
  | "TRADE_SELL_CREDIT"
  | "TRADE_BUY_CREDIT"
  | "TRADE_SELL_DEBIT"
  | "FEE"
  | "REVERSAL"
  | "ADJUSTMENT";

/** A single immutable ledger leg (read-only at the UI; I-1). */
export interface LedgerLeg {
  kind: LedgerKind;
  entryType: EntryType;
  /** Signed integer in base unit (Rial for FIAT, µg for ASSET). */
  signedAmount: number;
  /** Reference key shown for transparency (not the canonical internal key). */
  referenceKey: string;
}

export interface TradeOrder {
  /** TO-.YYYY.-.###### */
  name: string;
  side: PriceSide;
  status: TradeOrderStatus;
  assetCode: AssetCode;
  /** Gross Rial moved (before/after fee depending on side). */
  grossFiatRial: RialAmount;
  feeRial: RialAmount;
  /** Net asset amount in base unit (µg). */
  netAssetBase: AssetBaseAmount;
  pricePerGramRial: RialAmount;
  createdAt: IsoDateTime;
  settledAt: IsoDateTime | null;
  legs: LedgerLeg[];
}

// ─── Payment Gateway Transaction (F-2) ───────────────────────────────────────

export type PaymentStatus =
  | "INITIATED"
  | "PENDING"
  | "SUCCEEDED"
  | "FAILED"
  | "EXPIRED"
  | "REFUNDED";

export interface PaymentGatewayTransaction {
  name: string;
  status: PaymentStatus;
  amountRial: RialAmount;
  gateway: string;
  createdAt: IsoDateTime;
  /** Customer-visible follow-up reference for failed/refunded cases. */
  referenceId: string | null;
  /** Sandbox redirect/deep-link returned by the PSP adapter; no secret. */
  paymentUrl?: string | null;
}

// ─── Withdrawal Request (F-3) ────────────────────────────────────────────────

export type WithdrawalStatus =
  | "REQUESTED"
  | "APPROVED"
  | "PROCESSING"
  | "PAID"
  | "REJECTED"
  | "FAILED"
  | "REVERSED";

export interface WithdrawalRequest {
  name: string;
  status: WithdrawalStatus;
  amountRial: RialAmount;
  /** Masked destination, e.g. «••• ۱۲۳۴». Full value only in the bank flow. */
  bankMasked: string;
  createdAt: IsoDateTime;
}

// ─── Risk Flag (summary only for P3) ─────────────────────────────────────────

export type RiskSeverity = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
export type RiskFlagStatus = "OPEN" | "UNDER_REVIEW" | "RESOLVED" | "DISMISSED";

export interface RiskFlagSummary {
  /** True if any OPEN/UNDER_REVIEW flag blocks trading for this customer. */
  blocked: boolean;
  severity: RiskSeverity | null;
}

// ─── Unified transaction timeline item (docs 004 §B.1) ───────────────────────

export type TransactionFilter =
  | "DEPOSIT"
  | "WITHDRAWAL"
  | "BUY"
  | "SELL"
  | "FEE"
  | "REVERSAL"
  | "ADJUSTMENT";

/** A normalized status across orders / payments / withdrawals / ledger legs. */
export type TransactionStatus =
  | "pending"
  | "price_locked"
  | "confirmed"
  | "settled"
  | "failed"
  | "cancelled"
  | "reversed";

export interface TransactionItem {
  id: string;
  filter: TransactionFilter;
  /** Which balance the signed amount affects. */
  amountKind: "RIAL" | "GOLD18";
  /** Persian title, e.g. «خرید طلا». */
  titleFa: string;
  /** Signed integer base amount (+ credit / − debit). */
  signedAmount: number;
  status: TransactionStatus;
  occurredAt: IsoDateTime;
  /** Customer-facing reference shown on the receipt. */
  referenceId: string;
  /** Whether a receipt can be opened for this item. */
  hasReceipt: boolean;
  /** Expandable ledger legs (full transparency on the receipt). */
  legs?: LedgerLeg[];
  /** For reversals: link back to the original transaction. */
  reversalOf?: string;
}

// ─── BFF response envelope (docs 006 §5) ─────────────────────────────────────

export interface ApiMeta {
  idempotent_replay: boolean;
}

export interface ApiSuccess<T> {
  ok: true;
  data: T;
  request_id: string;
  meta: ApiMeta;
}

export interface ApiError {
  ok: false;
  error: { code: string; message: string; field: string | null };
  request_id: string;
}

export type ApiEnvelope<T> = ApiSuccess<T> | ApiError;

// ─── Aggregate dashboard payload (what /app/home consumes) ────────────────────

export interface DashboardData {
  customerName: string;
  kyc: KycStatus;
  asset: AssetProduct;
  wallet: WalletSummary;
  assetBalance: AssetBalance;
  price: PriceQuote;
  risk: RiskFlagSummary;
  pendingOrders: TradeOrder[];
  pendingDeposits: PaymentGatewayTransaction[];
  pendingWithdrawals: WithdrawalRequest[];
  recentTransactions: TransactionItem[];
  lastSettledOrder: TradeOrder | null;
  failedActivity: TransactionItem[];
  /** True for a brand-new customer with a real zero balance (empty state). */
  isNewCustomer: boolean;
}
