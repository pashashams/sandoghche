import { getAppDataBackend } from "@/lib/bff/appDataBackend";
import { handle, jsonError, jsonOk, requireMutation, requireSession } from "@/lib/bff/routeHelpers";

/**
 * GET    /api/quotes/:quoteId → read one of the current customer's own quotes.
 * DELETE /api/quotes/:quoteId → cancel one of the current customer's own quotes.
 *
 * Both are session-gated; ownership is enforced server-side (a customer can never
 * read or cancel another customer's quote — that reads back as NOT_FOUND). DELETE
 * is a mutation (CSRF). No order/payment/ledger effect.
 */
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ quoteId: string }> };

export async function GET(_request: Request, ctx: Ctx) {
  return handle(async () => {
    const res = await requireSession();
    if ("response" in res) return res.response;
    const { quoteId } = await ctx.params;
    if (!quoteId) return jsonError("NOT_FOUND");
    const appData = await getAppDataBackend();
    const quote = await appData.getQuote(res.session.customer, quoteId, {
      verified: res.session.kycStatus === "VERIFIED",
    });
    return jsonOk(quote);
  });
}

export async function DELETE(request: Request, ctx: Ctx) {
  return handle(async () => {
    const res = await requireMutation(request);
    if ("response" in res) return res.response;
    const { quoteId } = await ctx.params;
    if (!quoteId) return jsonError("NOT_FOUND");
    const appData = await getAppDataBackend();
    const quote = await appData.cancelQuote(res.session.customer, quoteId, {
      verified: res.session.kycStatus === "VERIFIED",
    });
    return jsonOk(quote);
  });
}
