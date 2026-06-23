import { getIdentityBackend } from "@/lib/bff/identityBackend";
import { handle, jsonOk, requireSession } from "@/lib/bff/routeHelpers";

/** GET /api/kyc/status — KYC status + derived tier (docs 006 §6 KYC). */
export const dynamic = "force-dynamic";

export async function GET() {
  return handle(async () => {
    const res = await requireSession();
    if ("response" in res) return res.response;
    const backend = await getIdentityBackend();
    return jsonOk(await backend.getKycStatus(res.session.customer));
  });
}
