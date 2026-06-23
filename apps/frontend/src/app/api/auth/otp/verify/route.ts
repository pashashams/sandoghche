import { getIdentityBackend } from "@/lib/bff/identityBackend";
import { clientIp, rateLimit } from "@/lib/bff/rateLimit";
import { createSession } from "@/lib/bff/session";
import { handle, jsonError, jsonOk, readJson, requestMeta } from "@/lib/bff/routeHelpers";
import type { SessionInfo } from "@/lib/bff/identityTypes";

/**
 * POST /api/auth/otp/verify — verify the OTP, register-or-login, open the BFF
 * session (httpOnly cookie + CSRF), and return the customer-safe session info,
 * masked profile and KYC status. No financial state is touched.
 */
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  return handle(async () => {
    const body = await readJson(request);
    const mobile = String(body.mobile ?? "");
    const code = String(body.code ?? "");
    const ip = clientIp(request);

    const rl = rateLimit(`otp_verify:${ip}:${mobile}`, 10, 600);
    if (!rl.ok) return jsonError("RATE_LIMITED");

    const backend = await getIdentityBackend();
    const result = await backend.verifyOtp(mobile, code, requestMeta(request));

    const session = await createSession({
      customer: result.customer,
      deviceSessionId: result.session_id,
      kycStatus: result.kyc.kyc_status,
      kycTier: result.kyc.kyc_tier,
    });

    const info: SessionInfo = {
      authenticated: true,
      customer: result.customer,
      kyc_status: result.kyc.kyc_status,
      kyc_tier: result.kyc.kyc_tier,
      csrf_token: session.csrf,
    };
    return jsonOk({ session: info, profile: result.profile, kyc: result.kyc });
  });
}
