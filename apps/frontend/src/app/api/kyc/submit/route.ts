import { getIdentityBackend } from "@/lib/bff/identityBackend";
import { updateSession } from "@/lib/bff/session";
import { handle, jsonError, jsonOk, readJson, requestMeta, requireMutation } from "@/lib/bff/routeHelpers";

/**
 * POST /api/kyc/submit — run a (mock Shahkar) KYC attempt for the session
 * customer and refresh the session's gating state. Mutation: CSRF. No real KYC
 * provider; no money movement.
 */
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  return handle(async () => {
    const res = await requireMutation(request);
    if ("response" in res) return res.response;

    const body = await readJson(request);
    const nationalId = body.national_id;
    if (typeof nationalId !== "string") return jsonError("NATIONAL_ID_INVALID");

    const backend = await getIdentityBackend();
    const kyc = await backend.submitKyc(res.session.customer, nationalId, requestMeta(request));
    await updateSession({ kycStatus: kyc.kyc_status, kycTier: kyc.kyc_tier });
    return jsonOk(kyc);
  });
}
