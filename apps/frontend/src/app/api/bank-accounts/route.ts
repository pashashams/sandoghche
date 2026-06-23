import { getIdentityBackend } from "@/lib/bff/identityBackend";
import { handle, jsonError, jsonOk, readJson, requestMeta, requireMutation, requireSession } from "@/lib/bff/routeHelpers";

/**
 * GET  /api/bank-accounts — list the customer's masked bank accounts.
 * POST /api/bank-accounts — add a PENDING bank account (full PAN never stored).
 * Mutation requires CSRF. No money movement.
 */
export const dynamic = "force-dynamic";

export async function GET() {
  return handle(async () => {
    const res = await requireSession();
    if ("response" in res) return res.response;
    const backend = await getIdentityBackend();
    return jsonOk(await backend.listBanks(res.session.customer));
  });
}

export async function POST(request: Request) {
  return handle(async () => {
    const res = await requireMutation(request);
    if ("response" in res) return res.response;

    const body = await readJson(request);
    const iban = body.iban;
    if (typeof iban !== "string") return jsonError("IBAN_INVALID");

    const backend = await getIdentityBackend();
    const account = await backend.addBank(
      res.session.customer,
      {
        iban,
        card_number: typeof body.card_number === "string" ? body.card_number : undefined,
        account_holder_name:
          typeof body.account_holder_name === "string" ? body.account_holder_name : undefined,
        bank_name: typeof body.bank_name === "string" ? body.bank_name : undefined,
      },
      requestMeta(request),
    );
    return jsonOk(account);
  });
}
