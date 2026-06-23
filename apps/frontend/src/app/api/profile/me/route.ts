import { getIdentityBackend } from "@/lib/bff/identityBackend";
import { handle, jsonOk, requireSession } from "@/lib/bff/routeHelpers";

/**
 * GET /api/profile/me — masked profile + derived KYC tier (docs 006 §6 Profile).
 * BFF-backed identity (Frappe or mock). Financial data stays mock elsewhere.
 */
export const dynamic = "force-dynamic";

export async function GET() {
  return handle(async () => {
    const res = await requireSession();
    if ("response" in res) return res.response;
    const backend = await getIdentityBackend();
    return jsonOk(await backend.getProfile(res.session.customer));
  });
}
