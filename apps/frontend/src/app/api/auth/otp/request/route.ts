import { getIdentityBackend } from "@/lib/bff/identityBackend";
import { clientIp, rateLimit } from "@/lib/bff/rateLimit";
import { handle, jsonError, jsonOk, readJson, requestMeta } from "@/lib/bff/routeHelpers";

/**
 * POST /api/auth/otp/request — ask for an OTP (docs 006 §6 Auth). First choke
 * point: a per (ip, mobile) rate limit in front of the backend's own limit.
 * In mock/dev mode the response includes `dev_code` for sandbox flows.
 */
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  return handle(async () => {
    const body = await readJson(request);
    const mobile = String(body.mobile ?? "");
    const ip = clientIp(request);

    const rl = rateLimit(`otp_req:${ip}:${mobile}`, 5, 600);
    if (!rl.ok) return jsonError("RATE_LIMITED");

    const backend = await getIdentityBackend();
    const result = await backend.requestOtp(mobile, requestMeta(request));
    return jsonOk(result);
  });
}
