import type { PriceQuote, PriceSnapshot } from "@/lib/types";
import { MOCK_NOW } from "./constants";

/**
 * Display-only price strip. buy > sell (customer pays the higher buy price,
 * receives the lower sell price) — the spread is applied by the engine
 * (RRF-18: buy=CEIL, sell=FLOOR around mid). Mock-only.
 */
export const mockPriceQuote: PriceQuote = {
  assetCode: "GOLD18",
  buyPerGramRial: 34_250_000,
  sellPerGramRial: 34_010_000,
  asOf: MOCK_NOW,
  ttlSeconds: 45,
};

/** A locked snapshot (used on buy/sell preview screens). Mock-only. */
export const mockBuySnapshot: PriceSnapshot = {
  lockToken: "snap_mock_buy_0001",
  assetCode: "GOLD18",
  side: "BUY",
  pricePerGramRial: 34_250_000,
  createdAt: MOCK_NOW,
  // expiresAt is illustrative; live screens run their own client countdown.
  expiresAt: "2026-06-22T14:33:30+03:30",
  status: "ACTIVE",
};
