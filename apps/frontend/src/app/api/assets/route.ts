import { getAppDataBackend } from "@/lib/bff/appDataBackend";
import { handle, jsonOk, requireSession } from "@/lib/bff/routeHelpers";

/**
 * GET /api/assets → gold assets bundle (balance + price + trade history) for
 * `/app/assets`. Session-gated; reads through the app-data backend.
 */
export const dynamic = "force-dynamic";

export async function GET() {
  return handle(async () => {
    const res = await requireSession();
    if ("response" in res) return res.response;
    const appData = await getAppDataBackend();
    const data = await appData.getAssets(res.session.customer, {
      verified: res.session.kycStatus === "VERIFIED",
    });
    return jsonOk(data);
  });
}
