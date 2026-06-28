import { getAppDataBackend } from "@/lib/bff/appDataBackend";
import { handle, jsonOk, requireSession } from "@/lib/bff/routeHelpers";

/**
 * GET /api/orders → trade order history (docs 006 §6 History). Session-gated;
 * reads through the app-data backend. Internal ledger keys are not exposed (§8).
 */
export const dynamic = "force-dynamic";

export async function GET() {
  return handle(async () => {
    const res = await requireSession();
    if ("response" in res) return res.response;
    const appData = await getAppDataBackend();
    const orders = await appData.getOrders(res.session.customer, {
      verified: res.session.kycStatus === "VERIFIED",
    });
    return jsonOk({ orders });
  });
}
