import { getSession } from "@/lib/bff/session";
import { handle, jsonOk } from "@/lib/bff/routeHelpers";
import type { SessionInfo } from "@/lib/bff/identityTypes";
import type { KycStatusValue, KycTier } from "@/lib/types";

/**
 * GET /api/auth/session — the customer-safe session snapshot the browser may
 * know (auth state, KYC gating, CSRF token). No customer data beyond this and
 * no Frappe token is ever exposed.
 */
export const dynamic = "force-dynamic";

export async function GET() {
  return handle(async () => {
    const session = await getSession();
    const info: SessionInfo = session
      ? {
          authenticated: true,
          customer: session.customer,
          kyc_status: (session.kycStatus as KycStatusValue) ?? null,
          kyc_tier: (session.kycTier as KycTier) ?? null,
          csrf_token: session.csrf,
        }
      : { authenticated: false, customer: null, kyc_status: null, kyc_tier: null, csrf_token: null };
    return jsonOk(info);
  });
}
