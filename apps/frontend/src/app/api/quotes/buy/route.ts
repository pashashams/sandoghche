import { getAppDataBackend } from "@/lib/bff/appDataBackend";
import { handle, jsonError, jsonOk, readJson, requireMutation } from "@/lib/bff/routeHelpers";
import type { QuoteRequestKind } from "@/lib/types";

/**
 * POST /api/quotes/buy → create a locked BUY quote (pre-invoice). Session-gated
 * mutation (CSRF). The browser calls this BFF route only; the BFF resolves the
 * actor from the session and calls Frappe server-side (service token +
 * X-Sandoghche-Actor). This NEVER creates an order or moves money — it returns a
 * priced, expiring preview. Payload is validated at this boundary.
 */
export const dynamic = "force-dynamic";

const KINDS: QuoteRequestKind[] = ["FIAT", "ASSET"];

export async function POST(request: Request) {
  return handle(async () => {
    const res = await requireMutation(request);
    if ("response" in res) return res.response;

    const body = await readJson(request);
    const requestedKind = body.requestedKind;
    const amount = body.amount;
    const assetCode = body.assetCode;
    const idempotencyKey = body.idempotencyKey;

    // Validate the internal payload (never trust the browser).
    if (typeof requestedKind !== "string" || !KINDS.includes(requestedKind as QuoteRequestKind)) {
      return jsonError("VALIDATION_ERROR", "requestedKind");
    }
    if (typeof amount !== "number" || !Number.isInteger(amount) || amount <= 0) {
      return jsonError("VALIDATION_ERROR", "amount");
    }
    if (assetCode !== undefined && typeof assetCode !== "string") {
      return jsonError("VALIDATION_ERROR", "assetCode");
    }
    if (idempotencyKey !== undefined && typeof idempotencyKey !== "string") {
      return jsonError("VALIDATION_ERROR", "idempotencyKey");
    }

    const appData = await getAppDataBackend();
    const quote = await appData.createBuyQuote(
      res.session.customer,
      {
        assetCode: assetCode as string | undefined,
        requestedKind: requestedKind as QuoteRequestKind,
        amount,
        idempotencyKey: idempotencyKey as string | undefined,
      },
      { verified: res.session.kycStatus === "VERIFIED" },
    );
    return jsonOk(quote);
  });
}
