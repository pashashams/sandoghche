import type { AssetBalance, WalletSummary } from "@/lib/types";

/**
 * Balances are DERIVED from the ledger (I-2). These mock numbers stand in for
 * SUM(signed_amount); the UI never shows an editable stored balance.
 * spendable = derived − (active CONFIRMED reservations + WITHDRAWAL_HOLD) (I-16).
 */
export const mockWallet: WalletSummary = {
  derivedRial: 152_400_000,
  spendableRial: 82_400_000, // 152.4M − 50M confirmed buy − 20M withdrawal hold
};

export const mockAssetBalance: AssetBalance = {
  assetCode: "GOLD18",
  derivedBase: 2_531_000, // 2.531 g
  spendableBase: 2_531_000,
};

/** A brand-new customer with a real zero balance (drives the empty state). */
export const mockEmptyWallet: WalletSummary = {
  derivedRial: 0,
  spendableRial: 0,
};

export const mockEmptyAssetBalance: AssetBalance = {
  assetCode: "GOLD18",
  derivedBase: 0,
  spendableBase: 0,
};
