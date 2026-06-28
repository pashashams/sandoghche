import { getAppDataBackend } from "@/lib/bff/appDataBackend";
import { handle, jsonOk, requireSession } from "@/lib/bff/routeHelpers";

/**
 * GET /api/wallet/balance → Rial wallet bundle (derived balance + recent
 * deposits/withdrawals; docs 006 §6 Wallet). Session-gated; reads through the
 * app-data backend. Balances are always DERIVED (I-2) — never a stored value.
 */
export const dynamic = "force-dynamic";

export async function GET() {
  return handle(async () => {
    const res = await requireSession();
    if ("response" in res) return res.response;
    const appData = await getAppDataBackend();
    const data = await appData.getWallet(res.session.customer, {
      verified: res.session.kycStatus === "VERIFIED",
    });
    return jsonOk(data);
  });
}
