import type { TransactionItem } from "@/lib/types";

/**
 * Unified transaction timeline (docs 004 §B.1): a single chronological view that
 * normalizes heterogeneous events (ledger legs + order/payment/withdrawal
 * headers) into one model. Each header item carries its expandable legs for the
 * receipt. Mock-only. Covers the hard cases: failed callback, expired price
 * lock, and a reversal linked to its original.
 */
export const mockTransactions: TransactionItem[] = [
  {
    id: "tx-0501",
    filter: "DEPOSIT",
    amountKind: "RIAL",
    titleFa: "شارژ کیف پول",
    signedAmount: 100_000_000,
    status: "pending",
    occurredAt: "2026-06-22T14:25:00+03:30",
    referenceId: "PG-2026-001207",
    hasReceipt: true,
  },
  {
    id: "tx-0500",
    filter: "BUY",
    amountKind: "RIAL",
    titleFa: "خرید طلا",
    signedAmount: -50_000_000,
    status: "confirmed",
    occurredAt: "2026-06-22T14:18:00+03:30",
    referenceId: "TO-2026-000412",
    hasReceipt: true,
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
    id: "tx-0498",
    filter: "WITHDRAWAL",
    amountKind: "RIAL",
    titleFa: "برداشت به حساب بانکی",
    signedAmount: -20_000_000,
    status: "pending",
    occurredAt: "2026-06-22T09:10:00+03:30",
    referenceId: "WR-2026-000077",
    hasReceipt: true,
  },
  {
    id: "tx-0495",
    filter: "DEPOSIT",
    amountKind: "RIAL",
    titleFa: "شارژ کیف پول",
    signedAmount: 80_000_000,
    status: "settled",
    occurredAt: "2026-06-20T10:05:00+03:30",
    referenceId: "PG-2026-001188",
    hasReceipt: true,
  },
  {
    id: "tx-0490",
    filter: "SELL",
    amountKind: "RIAL",
    titleFa: "فروش طلا",
    signedAmount: 17_004_000,
    status: "settled",
    occurredAt: "2026-06-19T16:44:00+03:30",
    referenceId: "TO-2026-000351",
    hasReceipt: true,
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
    id: "tx-0488",
    filter: "FEE",
    amountKind: "RIAL",
    titleFa: "کارمزد فروش طلا",
    signedAmount: -85_000,
    status: "settled",
    occurredAt: "2026-06-19T16:44:00+03:30",
    referenceId: "TO-2026-000351",
    hasReceipt: false,
  },
  {
    id: "tx-0480",
    filter: "DEPOSIT",
    amountKind: "RIAL",
    titleFa: "شارژ کیف پول",
    signedAmount: 40_000_000,
    status: "failed",
    occurredAt: "2026-06-18T19:40:00+03:30",
    referenceId: "PG-2026-001150",
    hasReceipt: true,
  },
  {
    id: "tx-0470",
    filter: "BUY",
    amountKind: "RIAL",
    titleFa: "خرید طلا",
    signedAmount: 0,
    status: "cancelled",
    occurredAt: "2026-06-18T09:30:00+03:30",
    referenceId: "TO-2026-000340",
    hasReceipt: true,
  },
  {
    id: "tx-0455",
    filter: "REVERSAL",
    amountKind: "RIAL",
    titleFa: "برگشت تراکنش قبلی",
    signedAmount: -6_800_000,
    status: "reversed",
    occurredAt: "2026-06-15T15:00:00+03:30",
    referenceId: "REV-2026-000018",
    hasReceipt: true,
    reversalOf: "TO-2026-000309",
  },
  {
    id: "tx-0440",
    filter: "ADJUSTMENT",
    amountKind: "RIAL",
    titleFa: "اصلاح سیستمی موجودی",
    signedAmount: 12_000,
    status: "settled",
    occurredAt: "2026-06-12T08:00:00+03:30",
    referenceId: "ADJ-2026-000004",
    hasReceipt: true,
  },
];

/** Five most recent for the dashboard «فعالیت اخیر» card. */
export const mockRecentTransactions = mockTransactions.slice(0, 5);

/** Failed / cancelled / reversed activity (docs 004 A.2 row). */
export const mockFailedActivity = mockTransactions.filter((t) =>
  ["failed", "cancelled", "reversed"].includes(t.status),
);
