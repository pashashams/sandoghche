import { getAppDataBackend } from "@/lib/bff/appDataBackend";
import { handle, jsonError, jsonOk, readJson, requireMutation } from "@/lib/bff/routeHelpers";

/**
 * POST /api/wallet/withdrawals → create a Withdrawal Request and HOLD. Payout
 * dispatch is explicitly out of scope for P5A.
 */
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  return handle(async () => {
    const res = await requireMutation(request);
    if ("response" in res) return res.response;

    const body = await readJson(request);
    const amountRial = body.amountRial;
    const bankAccount = body.bankAccount;
    const idempotencyKey = body.idempotencyKey;

    if (typeof amountRial !== "number" || !Number.isInteger(amountRial) || amountRial <= 0) {
      return jsonError("AMOUNT_OUT_OF_RANGE", "amountRial");
    }
    if (bankAccount !== undefined && typeof bankAccount !== "string") {
      return jsonError("VALIDATION_ERROR", "bankAccount");
    }
    if (idempotencyKey !== undefined && typeof idempotencyKey !== "string") {
      return jsonError("VALIDATION_ERROR", "idempotencyKey");
    }

    const appData = await getAppDataBackend();
    const withdrawal = await appData.requestWithdrawal(
      res.session.customer,
      {
        amountRial,
        bankAccount: bankAccount as string | undefined,
        idempotencyKey: idempotencyKey as string | undefined,
      },
      { verified: res.session.kycStatus === "VERIFIED" },
    );
    return jsonOk(withdrawal);
  });
}
