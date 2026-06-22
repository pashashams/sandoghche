import type { TradeOrder } from "@/lib/types";

/**
 * Trade Orders (F-1). Legs follow the canonical 3-leg buy/sell shape
 * (TRADE_*_DEBIT / FEE / TRADE_*_CREDIT). Mock-only — no settlement runs here.
 */
export const mockOrders: TradeOrder[] = [
  {
    name: "TO-2026-000412",
    side: "BUY",
    status: "CONFIRMED",
    assetCode: "GOLD18",
    grossFiatRial: 50_000_000,
    feeRial: 250_000,
    netAssetBase: 1_452_300,
    pricePerGramRial: 34_250_000,
    createdAt: "2026-06-22T14:18:00+03:30",
    settledAt: null,
    legs: [
      {
        kind: "FIAT",
        entryType: "TRADE_BUY_DEBIT",
        signedAmount: -49_750_000,
        referenceKey: "TO-2026-000412 / FIAT",
      },
      {
        kind: "FIAT",
        entryType: "FEE",
        signedAmount: -250_000,
        referenceKey: "TO-2026-000412 / FEE",
      },
      {
        kind: "ASSET",
        entryType: "TRADE_BUY_CREDIT",
        signedAmount: 1_452_300,
        referenceKey: "TO-2026-000412 / ASSET",
      },
    ],
  },
  {
    name: "TO-2026-000398",
    side: "BUY",
    status: "SETTLED",
    assetCode: "GOLD18",
    grossFiatRial: 30_000_000,
    feeRial: 150_000,
    netAssetBase: 872_100,
    pricePerGramRial: 34_210_000,
    createdAt: "2026-06-21T11:02:00+03:30",
    settledAt: "2026-06-21T11:02:14+03:30",
    legs: [
      {
        kind: "FIAT",
        entryType: "TRADE_BUY_DEBIT",
        signedAmount: -29_850_000,
        referenceKey: "TO-2026-000398 / FIAT",
      },
      {
        kind: "FIAT",
        entryType: "FEE",
        signedAmount: -150_000,
        referenceKey: "TO-2026-000398 / FEE",
      },
      {
        kind: "ASSET",
        entryType: "TRADE_BUY_CREDIT",
        signedAmount: 872_100,
        referenceKey: "TO-2026-000398 / ASSET",
      },
    ],
  },
  {
    name: "TO-2026-000351",
    side: "SELL",
    status: "SETTLED",
    assetCode: "GOLD18",
    grossFiatRial: 17_004_000,
    feeRial: 85_000,
    netAssetBase: 500_000,
    pricePerGramRial: 34_008_000,
    createdAt: "2026-06-19T16:44:00+03:30",
    settledAt: "2026-06-19T16:44:09+03:30",
    legs: [
      {
        kind: "ASSET",
        entryType: "TRADE_SELL_DEBIT",
        signedAmount: -500_000,
        referenceKey: "TO-2026-000351 / ASSET",
      },
      {
        kind: "FIAT",
        entryType: "TRADE_SELL_CREDIT",
        signedAmount: 17_004_000,
        referenceKey: "TO-2026-000351 / FIAT",
      },
      {
        kind: "FIAT",
        entryType: "FEE",
        signedAmount: -85_000,
        referenceKey: "TO-2026-000351 / FEE",
      },
    ],
  },
  {
    name: "TO-2026-000340",
    side: "BUY",
    status: "FAILED",
    assetCode: "GOLD18",
    grossFiatRial: 20_000_000,
    feeRial: 0,
    netAssetBase: 0,
    pricePerGramRial: 34_180_000,
    createdAt: "2026-06-18T09:30:00+03:30",
    settledAt: null,
    legs: [],
  },
  {
    name: "TO-2026-000309",
    side: "SELL",
    status: "REVERSED",
    assetCode: "GOLD18",
    grossFiatRial: 6_800_000,
    feeRial: 34_000,
    netAssetBase: 200_000,
    pricePerGramRial: 34_000_000,
    createdAt: "2026-06-15T13:12:00+03:30",
    settledAt: "2026-06-15T13:12:20+03:30",
    legs: [],
  },
];

export const mockPendingOrders = mockOrders.filter((o) =>
  ["DRAFT", "PRICE_LOCKED", "CONFIRMED"].includes(o.status),
);

export const mockLastSettledOrder =
  mockOrders.find((o) => o.status === "SETTLED") ?? null;
