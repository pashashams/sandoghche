import { getAppDataBackend } from "@/lib/bff/appDataBackend";
import { handle, jsonError, jsonOk, readJson, requireMutation } from "@/lib/bff/routeHelpers";

/**
 * POST /api/wallet/deposit/start → create a sandbox Payment Gateway Transaction.
 * Session + CSRF required. No production PSP credentials or client secrets.
 */
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  return handle(async () => {
    const res = await requireMutation(request);
    if ("response" in res) return res.response;

    const body = await readJson(request);
    const amountRial = body.amountRial;
    const idempotencyKey = body.idempotencyKey;

    if (typeof amountRial !== "number" || !Number.isInteger(amountRial) || amountRial <= 0) {
      return jsonError("AMOUNT_OUT_OF_RANGE", "amountRial");
    }
    if (idempotencyKey !== undefined && typeof idempotencyKey !== "string") {
      return jsonError("VALIDATION_ERROR", "idempotencyKey");
    }

    const appData = await getAppDataBackend();
    const payment = await appData.initiateDeposit(
      res.session.customer,
      {
        amountRial,
        idempotencyKey: idempotencyKey as string | undefined,
      },
      { verified: res.session.kycStatus === "VERIFIED" },
    );
    return jsonOk(payment);
  });
}
