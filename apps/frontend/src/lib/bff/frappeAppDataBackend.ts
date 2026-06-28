import { callMethod } from "./frappeClient";
import { BackendError } from "./identityBackend";
import type { AppDataBackend, DashboardIdentity } from "./appDataBackend";
import { firstName, kycSummary, riskFromProfile } from "./appDataShared";
import type { AssetsPageData, WalletPageData } from "@/lib/app/types";
import {
  GRAM_IN_BASE,
  type AssetBalance,
  type AssetProduct,
  type DashboardData,
  type KycStatusValue,
  type PaymentGatewayTransaction,
  type PaymentStatus,
  type PriceQuote,
  type PriceSide,
  type Quote,
  type QuoteRequestKind,
  type QuoteStatus,
  type TradeOrder,
  type TradeOrderStatus,
  type TransactionFilter,
  type TransactionItem,
  type TransactionStatus,
  type WalletSummary,
  type WithdrawalRequest,
  type WithdrawalStatus,
} from "@/lib/types";

/**
 * Frappe-backed app-data backend (the real financial boundary). Reads use
 * `sandoghche_core.api.app_data.*`; P5A wallet mutations use `api.payments` and
 * `api.wallet`. Active only when IDENTITY_BACKEND=frappe AND
 * NEXT_PUBLIC_USE_MOCK_DATA=false.
 *
 * Mirrors `frappeIdentityBackend`: the server-only `callMethod` attaches the
 * service token + X-Sandoghche-Actor header (the customer the BFF resolved from
 * the session); the browser never reaches Frappe and never sets that header. Each
 * call returns the canonical envelope, which we unwrap; backend snake_case
 * payloads are mapped here to the camelCase frontend view models (the same shapes
 * mockAppDataBackend produces), keeping Persian labels in this frontend layer.
 *
 * Honesty: when the backend has no price tick it returns `available: false`,
 * which becomes a controlled UPSTREAM_UNAVAILABLE — never a fabricated price.
 */

const M = "sandoghche_core.api.app_data";
const Q = "sandoghche_core.api.quotes";
const P = "sandoghche_core.api.payments";
const W = "sandoghche_core.api.wallet";

interface Envelope<T> {
  ok: boolean;
  data?: T;
  error?: { code: string; message: string; field: string | null };
}

function unwrap<T>(env: Envelope<T>): T {
  if (env && env.ok) return env.data as T;
  throw new BackendError(env?.error?.code ?? "INTERNAL_ERROR", env?.error?.field ?? null);
}

// ── Backend (snake_case) payload shapes ──────────────────────────────────────

interface BAsset {
  asset_code: string;
  display_name: string;
  base_unit: string;
  base_unit_scale: number;
  is_tradable: boolean;
}
interface BBalance {
  asset_code: string;
  derived_base: number;
  spendable_base: number;
}
interface BWallet {
  asset_code: string;
  derived_rial: number;
  spendable_rial: number;
}
interface BPrice {
  asset_code: string;
  buy_per_gram_rial: number;
  sell_per_gram_rial: number;
  as_of: string | null;
  ttl_seconds: number;
}
interface BPriceSnap extends Partial<BPrice> {
  available: boolean;
  asset_code: string;
}
interface BPayment {
  name: string;
  status: string;
  amount_rial: number;
  gateway: string;
  reference_id: string | null;
  created_at: string | null;
  payment_url?: string | null;
}
interface BWithdrawal {
  name: string;
  status: string;
  amount_rial: number;
  bank_masked: string | null;
  created_at: string | null;
}
interface BOrder {
  name: string;
  side: string;
  status: string;
  asset_code: string;
  gross_fiat_rial: number;
  fee_rial: number;
  net_asset_base: number;
  price_per_gram_rial: number;
  created_at: string | null;
  settled_at: string | null;
}
interface BTx {
  id: string;
  filter: string;
  amount_kind: string;
  signed_amount: number;
  status: string;
  occurred_at: string | null;
  reference_id: string;
  has_receipt: boolean;
}
interface BQuote {
  quote_id: string;
  status: string;
  asset_code: string;
  side: string;
  requested_kind: string;
  requested_fiat_rial: number;
  requested_asset_base: number;
  price_per_gram_rial: number;
  gross_fiat_rial: number;
  fee_rial: number;
  net_fiat_rial: number;
  asset_base: number;
  base_unit: string;
  base_unit_scale: number;
  as_of: string | null;
  valid_until: string | null;
  ttl_seconds: number;
  expires_in_seconds: number;
  quote_fingerprint: string;
  kyc_status: string;
  kyc_required: boolean;
  wallet_spendable_rial: number;
  wallet_sufficient: boolean;
  can_continue: boolean;
  idempotent_replay: boolean;
}
interface BWalletBundle {
  wallet: BWallet;
  deposits: BPayment[];
  withdrawals: BWithdrawal[];
}
interface BAssetsBundle {
  asset: BAsset | null;
  balance: BBalance;
  price: BPrice | null;
  history: BTx[];
}
interface BDashboard {
  wallet: BWallet;
  asset: BAsset | null;
  asset_balance: BBalance;
  price: BPrice | null;
  orders: BOrder[];
  transactions: BTx[];
  deposits: BPayment[];
  withdrawals: BWithdrawal[];
}

// ── Mappers (snake_case → frontend view models) ──────────────────────────────

const FALLBACK_ASSET: AssetProduct = {
  assetCode: "GOLD18",
  nameFa: "طلای ۱۸ عیار آب‌شده",
  baseUnit: "µg",
  gramUnitScale: GRAM_IN_BASE,
  isTradable: true,
};

const ZERO_PRICE: PriceQuote = {
  assetCode: "GOLD18",
  buyPerGramRial: 0,
  sellPerGramRial: 0,
  asOf: "",
  ttlSeconds: 0,
};

const TX_TITLE_FA: Record<TransactionFilter, string> = {
  DEPOSIT: "واریز ریال",
  WITHDRAWAL: "برداشت ریال",
  BUY: "خرید طلا",
  SELL: "فروش طلا",
  FEE: "کارمزد",
  REVERSAL: "برگشت تراکنش",
  ADJUSTMENT: "اصلاح حساب",
};

const PENDING_ORDER_STATUS = ["DRAFT", "PRICE_LOCKED", "CONFIRMED"];
const PENDING_DEPOSIT_STATUS = ["INITIATED", "PENDING"];
const PENDING_WITHDRAWAL_STATUS = ["REQUESTED", "APPROVED", "PROCESSING"];
const FAILED_ORDER_STATUS = ["FAILED", "CANCELLED", "REVERSED"];
const FAILED_TX_STATUS: Record<string, TransactionStatus> = {
  FAILED: "failed",
  CANCELLED: "cancelled",
  REVERSED: "reversed",
};

function mapAsset(a: BAsset | null): AssetProduct {
  if (!a) return FALLBACK_ASSET;
  return {
    assetCode: "GOLD18",
    nameFa: a.display_name,
    baseUnit: "µg",
    gramUnitScale: a.base_unit_scale || GRAM_IN_BASE,
    isTradable: a.is_tradable,
  };
}

function mapBalance(b: BBalance): AssetBalance {
  return { assetCode: "GOLD18", derivedBase: b.derived_base, spendableBase: b.spendable_base };
}

function mapWallet(w: BWallet): WalletSummary {
  return { derivedRial: w.derived_rial, spendableRial: w.spendable_rial };
}

function mapPrice(p: BPrice): PriceQuote {
  return {
    assetCode: "GOLD18",
    buyPerGramRial: p.buy_per_gram_rial,
    sellPerGramRial: p.sell_per_gram_rial,
    asOf: p.as_of ?? "",
    ttlSeconds: p.ttl_seconds,
  };
}

function mapPayment(p: BPayment): PaymentGatewayTransaction {
  return {
    name: p.name,
    status: p.status as PaymentStatus,
    amountRial: p.amount_rial,
    gateway: p.gateway,
    createdAt: p.created_at ?? "",
    referenceId: p.reference_id,
    paymentUrl: p.payment_url ?? null,
  };
}

function mapWithdrawal(w: BWithdrawal): WithdrawalRequest {
  return {
    name: w.name,
    status: w.status as WithdrawalStatus,
    amountRial: w.amount_rial,
    bankMasked: w.bank_masked ?? "",
    createdAt: w.created_at ?? "",
  };
}

function mapOrder(o: BOrder): TradeOrder {
  return {
    name: o.name,
    side: o.side as PriceSide,
    status: o.status as TradeOrderStatus,
    assetCode: "GOLD18",
    grossFiatRial: o.gross_fiat_rial,
    feeRial: o.fee_rial,
    netAssetBase: o.net_asset_base,
    pricePerGramRial: o.price_per_gram_rial,
    createdAt: o.created_at ?? "",
    settledAt: o.settled_at,
    legs: [],
  };
}

function mapTx(t: BTx): TransactionItem {
  const filter = t.filter as TransactionFilter;
  return {
    id: t.id,
    filter,
    amountKind: t.amount_kind === "RIAL" ? "RIAL" : "GOLD18",
    titleFa: TX_TITLE_FA[filter] ?? "تراکنش",
    signedAmount: t.signed_amount,
    status: t.status as TransactionStatus,
    occurredAt: t.occurred_at ?? "",
    referenceId: t.reference_id,
    hasReceipt: t.has_receipt,
  };
}

function mapQuote(q: BQuote): Quote {
  return {
    quoteId: q.quote_id,
    status: q.status as QuoteStatus,
    assetCode: "GOLD18",
    side: q.side as PriceSide,
    requestedKind: q.requested_kind as QuoteRequestKind,
    requestedFiatRial: q.requested_fiat_rial,
    requestedAssetBase: q.requested_asset_base,
    pricePerGramRial: q.price_per_gram_rial,
    grossFiatRial: q.gross_fiat_rial,
    feeRial: q.fee_rial,
    netFiatRial: q.net_fiat_rial,
    assetBase: q.asset_base,
    baseUnit: q.base_unit || "µg",
    baseUnitScale: q.base_unit_scale || GRAM_IN_BASE,
    asOf: q.as_of,
    validUntil: q.valid_until,
    ttlSeconds: q.ttl_seconds,
    expiresInSeconds: q.expires_in_seconds,
    quoteFingerprint: q.quote_fingerprint,
    kycStatus: q.kyc_status as KycStatusValue,
    kycRequired: q.kyc_required,
    walletSpendableRial: q.wallet_spendable_rial,
    walletSufficient: q.wallet_sufficient,
    canContinue: q.can_continue,
    idempotentReplay: q.idempotent_replay,
  };
}

function orderToFailedTx(o: TradeOrder): TransactionItem {
  return {
    id: o.name,
    filter: o.side === "BUY" ? "BUY" : "SELL",
    amountKind: "RIAL",
    titleFa: o.side === "BUY" ? "خرید طلا" : "فروش طلا",
    signedAmount: 0,
    status: FAILED_TX_STATUS[o.status] ?? "failed",
    occurredAt: o.createdAt,
    referenceId: o.name,
    hasReceipt: false,
  };
}

export const frappeAppDataBackend: AppDataBackend = {
  async getDashboard(actor, { profile, kyc }: DashboardIdentity): Promise<DashboardData> {
    const fin = unwrap(
      await callMethod<Envelope<BDashboard>>(`${M}.get_dashboard`, {}, { actor }),
    );
    const orders = fin.orders.map(mapOrder);
    const transactions = fin.transactions.map(mapTx);
    const deposits = fin.deposits.map(mapPayment);
    const withdrawals = fin.withdrawals.map(mapWithdrawal);
    const wallet = mapWallet(fin.wallet);
    const assetBalance = mapBalance(fin.asset_balance);

    return {
      customerName: firstName(profile.full_name),
      kyc: kycSummary(kyc),
      asset: mapAsset(fin.asset),
      wallet,
      assetBalance,
      price: fin.price ? mapPrice(fin.price) : ZERO_PRICE,
      risk: riskFromProfile(profile),
      pendingOrders: orders.filter((o) => PENDING_ORDER_STATUS.includes(o.status)),
      pendingDeposits: deposits.filter((d) => PENDING_DEPOSIT_STATUS.includes(d.status)),
      pendingWithdrawals: withdrawals.filter((w) =>
        PENDING_WITHDRAWAL_STATUS.includes(w.status),
      ),
      recentTransactions: transactions,
      lastSettledOrder: orders.find((o) => o.status === "SETTLED") ?? null,
      failedActivity: orders
        .filter((o) => FAILED_ORDER_STATUS.includes(o.status))
        .map(orderToFailedTx),
      isNewCustomer:
        wallet.derivedRial === 0 &&
        assetBalance.derivedBase === 0 &&
        orders.length === 0 &&
        transactions.length === 0,
    };
  },

  async getWallet(actor): Promise<WalletPageData> {
    const w = unwrap(
      await callMethod<Envelope<BWalletBundle>>(`${M}.get_wallet_summary`, {}, { actor }),
    );
    return {
      wallet: mapWallet(w.wallet),
      deposits: w.deposits.map(mapPayment),
      withdrawals: w.withdrawals.map(mapWithdrawal),
    };
  },

  async getAssets(actor): Promise<AssetsPageData> {
    const a = unwrap(
      await callMethod<Envelope<BAssetsBundle>>(`${M}.get_assets`, {}, { actor }),
    );
    return {
      asset: mapAsset(a.asset),
      balance: mapBalance(a.balance),
      price: a.price ? mapPrice(a.price) : ZERO_PRICE,
      history: a.history.map(mapTx),
    };
  },

  async getOrders(actor): Promise<TradeOrder[]> {
    const r = unwrap(
      await callMethod<Envelope<{ orders: BOrder[] }>>(`${M}.list_orders`, {}, { actor }),
    );
    return r.orders.map(mapOrder);
  },

  async getTransactions(actor, _ctx, filter?: TransactionFilter): Promise<TransactionItem[]> {
    const r = unwrap(
      await callMethod<Envelope<{ items: BTx[] }>>(
        `${M}.list_transactions`,
        filter ? { filter } : {},
        { actor },
      ),
    );
    return r.items.map(mapTx);
  },

  async getPrice(): Promise<PriceQuote> {
    const p = unwrap(
      await callMethod<Envelope<BPriceSnap>>(`${M}.get_price_snapshot`, {}, {}),
    );
    if (!p.available) throw new BackendError("UPSTREAM_UNAVAILABLE");
    return {
      assetCode: "GOLD18",
      buyPerGramRial: p.buy_per_gram_rial ?? 0,
      sellPerGramRial: p.sell_per_gram_rial ?? 0,
      asOf: p.as_of ?? "",
      ttlSeconds: p.ttl_seconds ?? 0,
    };
  },

  async createBuyQuote(actor, input): Promise<Quote> {
    const q = unwrap(
      await callMethod<Envelope<BQuote>>(
        `${Q}.create_buy_quote`,
        {
          asset_code: input.assetCode ?? "GOLD18",
          requested_kind: input.requestedKind,
          amount: input.amount,
          idempotency_key: input.idempotencyKey,
        },
        { actor },
      ),
    );
    return mapQuote(q);
  },

  async getQuote(actor, quoteId): Promise<Quote> {
    const q = unwrap(
      await callMethod<Envelope<BQuote>>(`${Q}.get_quote`, { quote_id: quoteId }, { actor }),
    );
    return mapQuote(q);
  },

  async cancelQuote(actor, quoteId): Promise<Quote> {
    const q = unwrap(
      await callMethod<Envelope<BQuote>>(`${Q}.cancel_quote`, { quote_id: quoteId }, { actor }),
    );
    return mapQuote(q);
  },

  async initiateDeposit(actor, input): Promise<PaymentGatewayTransaction> {
    const p = unwrap(
      await callMethod<Envelope<BPayment>>(
        `${P}.initiate_deposit`,
        {
          amount_rial: input.amountRial,
          idempotency_key: input.idempotencyKey,
        },
        { actor },
      ),
    );
    return mapPayment(p);
  },

  async verifyDeposit(actor, input): Promise<PaymentGatewayTransaction> {
    const p = unwrap(
      await callMethod<Envelope<BPayment>>(
        `${P}.verify_deposit`,
        {
          payment: input.paymentName,
          expected_amount_rial: input.expectedAmountRial,
        },
        { actor },
      ),
    );
    return mapPayment(p);
  },

  async requestWithdrawal(actor, input): Promise<WithdrawalRequest> {
    const w = unwrap(
      await callMethod<Envelope<BWithdrawal>>(
        `${W}.request_withdrawal`,
        {
          amount_rial: input.amountRial,
          bank_account: input.bankAccount,
          idempotency_key: input.idempotencyKey,
        },
        { actor },
      ),
    );
    return mapWithdrawal(w);
  },
};
