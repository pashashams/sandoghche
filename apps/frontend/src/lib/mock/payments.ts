import type { PaymentGatewayTransaction } from "@/lib/types";

/** Deposits via PSP (F-2). Mock-only — no real gateway is contacted. */
export const mockPayments: PaymentGatewayTransaction[] = [
  {
    name: "PG-2026-001207",
    status: "PENDING",
    amountRial: 100_000_000,
    gateway: "زرین‌پال",
    createdAt: "2026-06-22T14:25:00+03:30",
    referenceId: null,
  },
  {
    name: "PG-2026-001188",
    status: "SUCCEEDED",
    amountRial: 80_000_000,
    gateway: "زرین‌پال",
    createdAt: "2026-06-20T10:05:00+03:30",
    referenceId: "RP-77124509",
  },
  {
    name: "PG-2026-001150",
    status: "FAILED",
    amountRial: 40_000_000,
    gateway: "زرین‌پال",
    createdAt: "2026-06-18T19:40:00+03:30",
    referenceId: "RP-77098321",
  },
];

export const mockPendingDeposits = mockPayments.filter((p) =>
  ["INITIATED", "PENDING"].includes(p.status),
);
