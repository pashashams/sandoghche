import { getIdentityBackend } from "@/lib/bff/identityBackend";
import { handle, jsonError, jsonOk, readJson, requestMeta, requireMutation, requireSession } from "@/lib/bff/routeHelpers";

/**
 * GET  /api/device-sessions — list the customer's sessions (current marked).
 * POST /api/device-sessions — { action: "revoke", session_id } | { action: "revoke_all" }.
 * Revoke-all is a step-up "sign out everywhere" that keeps the current session.
 * Mutation requires CSRF.
 */
export const dynamic = "force-dynamic";

export async function GET() {
  return handle(async () => {
    const res = await requireSession();
    if ("response" in res) return res.response;
    const backend = await getIdentityBackend();
    return jsonOk(await backend.listSessions(res.session.customer, res.session.deviceSessionId));
  });
}

export async function POST(request: Request) {
  return handle(async () => {
    const res = await requireMutation(request);
    if ("response" in res) return res.response;

    const body = await readJson(request);
    const action = body.action;
    const backend = await getIdentityBackend();
    const meta = requestMeta(request);

    if (action === "revoke_all") {
      const out = await backend.revokeAllSessions(res.session.customer, res.session.deviceSessionId, meta);
      return jsonOk(out);
    }
    if (action === "revoke") {
      const sessionId = body.session_id;
      if (typeof sessionId !== "string") return jsonError("NOT_FOUND");
      await backend.revokeSession(res.session.customer, sessionId, meta);
      return jsonOk({ revoked: sessionId });
    }
    return jsonError("VALIDATION_ERROR");
  });
}
