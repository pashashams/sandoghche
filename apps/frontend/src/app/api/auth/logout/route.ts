import { getIdentityBackend } from "@/lib/bff/identityBackend";
import { destroySession } from "@/lib/bff/session";
import { handle, jsonOk, requireMutation } from "@/lib/bff/routeHelpers";

/**
 * POST /api/auth/logout — revoke the current device session and clear the BFF
 * cookie. Requires a valid CSRF token (mutation).
 */
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  return handle(async () => {
    const res = await requireMutation(request);
    if ("response" in res) return res.response;

    const backend = await getIdentityBackend();
    await backend.logout(res.session.customer, res.session.deviceSessionId);
    await destroySession();
    return jsonOk({ logged_out: true });
  });
}
