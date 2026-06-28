import { bffDelete, bffGet, bffPost } from "@/lib/bff/apiClient";
import type {
  CreateBuyQuoteInput,
  DashboardData,
  PriceQuote,
  Quote,
  TradeOrder,
  TransactionFilter,
  TransactionItem,
} from "@/lib/types";
import type { AssetsPageData, WalletPageData } from "./types";

/**
 * Authenticated app data client (Phase 5). The single, typed seam the app's
 * client components use to read real data — Browser → BFF (`/api/*`) only, never
 * Frappe directly. Each function returns the unwrapped, typed payload; the BFF
 * already turned the canonical envelope + error codes into a `BffError` (see
 * `@/lib/bff/apiClient`). Mutations (buy/sell/payment) are intentionally absent:
 * Phase 5 is read-only integration.
 */

/** Aggregate dashboard payload for `/app/home`. */
export function fetchDashboard(): Promise<DashboardData> {
  return bffGet<DashboardData>("/api/app/dashboard");
}

/** Rial wallet bundle (balance + recent deposits/withdrawals). */
export function fetchWallet(): Promise<WalletPageData> {
  return bffGet<WalletPageData>("/api/wallet/balance");
}

/** Gold assets bundle (balance + price + trade history). */
export function fetchAssets(): Promise<AssetsPageData> {
  return bffGet<AssetsPageData>("/api/assets");
}

/** Trade order history. */
export function fetchOrders(): Promise<TradeOrder[]> {
  return bffGet<{ orders: TradeOrder[] }>("/api/orders").then((r) => r.orders);
}

/** Unified transaction timeline, optionally filtered to one canonical kind. */
export function fetchTransactions(
  filter?: TransactionFilter,
): Promise<TransactionItem[]> {
  const qs = filter ? `?filter=${encodeURIComponent(filter)}` : "";
  return bffGet<{ items: TransactionItem[] }>(`/api/transactions${qs}`).then(
    (r) => r.items,
  );
}

/** Display-only current price (not a settlement quote). */
export function fetchPrice(): Promise<PriceQuote> {
  return bffGet<PriceQuote>("/api/price/current");
}

/**
 * Quote / pre-invoice (Phase 6A). A locked BUY quote with an honest expiry. This
 * is NOT an order — it never moves money. The CTA to place an order is a later
 * phase (the returned quote's `canContinue` is always false).
 */
export function createBuyQuote(input: CreateBuyQuoteInput): Promise<Quote> {
  return bffPost<Quote>("/api/quotes/buy", input);
}

/** Read one of the current customer's own quotes (ownership enforced server-side). */
export function getQuote(quoteId: string): Promise<Quote> {
  return bffGet<Quote>(`/api/quotes/${encodeURIComponent(quoteId)}`);
}

/** Cancel one of the current customer's own ACTIVE quotes. */
export function cancelQuote(quoteId: string): Promise<Quote> {
  return bffDelete<Quote>(`/api/quotes/${encodeURIComponent(quoteId)}`);
}
