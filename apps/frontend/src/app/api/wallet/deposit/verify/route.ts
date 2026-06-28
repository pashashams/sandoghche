import { getAppDataBackend } from "@/lib/bff/appDataBackend";
import { handle, jsonError, jsonOk, readJson, requireMutation } from "@/lib/bff/routeHelpers";

/**
 * POST /api/wallet/deposit/verify → verify a sandbox PSP deposit. The backend
 * re-checks the original Payment Gateway Transaction amount before posting.
 */
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  return handle(async () => {
    const res = await requireMutation(request);
    if ("response" in res) return res.response;

    const body = await readJson(request);
    const paymentName = body.paymentName;
    const expectedAmountRial = body.expectedAmountRial;

    if (typeof paymentName !== "string" || !paymentName.trim()) {
      return jsonError("VALIDATION_ERROR", "paymentName");
    }
    if (
      expectedAmountRial !== undefined &&
      (typeof expectedAmountRial !== "number" ||
        !Number.isInteger(expectedAmountRial) ||
        expectedAmountRial <= 0)
    ) {
      return jsonError("AMOUNT_OUT_OF_RANGE", "expectedAmountRial");
    }

    const appData = await getAppDataBackend();
    const payment = await appData.verifyDeposit(
      res.session.customer,
      {
        paymentName,
        expectedAmountRial: expectedAmountRial as number | undefined,
      },
      { verified: res.session.kycStatus === "VERIFIED" },
    );
    return jsonOk(payment);
  });
}
