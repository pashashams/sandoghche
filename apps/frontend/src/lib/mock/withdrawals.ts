import type { WithdrawalRequest } from "@/lib/types";

/**
 * Withdrawals (F-3). Open requests reflect a WITHDRAWAL_HOLD in the balance
 * (RRF-01). Bank destination is always masked. Mock-only.
 */
export const mockWithdrawals: WithdrawalRequest[] = [
  {
    name: "WR-2026-000077",
    status: "PROCESSING",
    amountRial: 20_000_000,
    bankMasked: "••• ۱۲۳۴",
    createdAt: "2026-06-22T09:10:00+03:30",
  },
  {
    name: "WR-2026-000061",
    status: "PAID",
    amountRial: 35_000_000,
    bankMasked: "••• ۱۲۳۴",
    createdAt: "2026-06-17T14:00:00+03:30",
  },
];

export const mockPendingWithdrawals = mockWithdrawals.filter((w) =>
  ["REQUESTED", "APPROVED", "PROCESSING"].includes(w.status),
);
