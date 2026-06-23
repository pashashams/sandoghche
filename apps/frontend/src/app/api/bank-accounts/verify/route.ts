import { getIdentityBackend } from "@/lib/bff/identityBackend";
import { handle, jsonError, jsonOk, readJson, requestMeta, requireMutation } from "@/lib/bff/routeHelpers";

/**
 * POST /api/bank-accounts/verify — verify ownership via the mock provider. A
 * verified account can lift the customer to TIER_2 (derived). Mutation: CSRF.
 */
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  return handle(async () => {
    const res = await requireMutation(request);
    if ("response" in res) return res.response;

    const body = await readJson(request);
    const bankAccount = body.bank_account;
    if (typeof bankAccount !== "string") return jsonError("NOT_FOUND");

    const backend = await getIdentityBackend();
    const account = await backend.verifyBank(res.session.customer, bankAccount, requestMeta(request));
    return jsonOk(account);
  });
}
