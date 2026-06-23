import { getIdentityBackend } from "@/lib/bff/identityBackend";
import { handle, jsonOk, readJson, requireMutation } from "@/lib/bff/routeHelpers";

/**
 * POST /api/profile/update — update basic fields only (full_name, email). Mobile
 * (OTP-verified) and national_id (KYC) are not editable here. Mutation: CSRF.
 */
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  return handle(async () => {
    const res = await requireMutation(request);
    if ("response" in res) return res.response;

    const body = await readJson(request);
    const backend = await getIdentityBackend();
    const profile = await backend.updateProfile(res.session.customer, {
      full_name: typeof body.full_name === "string" ? body.full_name : undefined,
      email: typeof body.email === "string" ? body.email : undefined,
    });
    return jsonOk(profile);
  });
}
