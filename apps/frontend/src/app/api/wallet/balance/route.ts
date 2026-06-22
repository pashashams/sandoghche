import { NextResponse } from "next/server";
import { ok } from "@/lib/bff/envelope";
import { mockAssetBalance, mockWallet } from "@/lib/mock";

/**
 * BFF: GET /api/wallet/balance → derived balances (docs 006 §6 Wallet).
 * P3 returns mock data in the canonical envelope. P4+ proxies to Frappe
 * `wallet.get_balances` server-side. Balances are always derived (I-2).
 */
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(
    ok({ wallet: mockWallet, assets: [mockAssetBalance] }),
  );
}
