import { getAppDataBackend } from "@/lib/bff/appDataBackend";
import { handle, jsonOk, requireSession } from "@/lib/bff/routeHelpers";
import type { TransactionFilter } from "@/lib/types";

/**
 * GET /api/transactions[?filter=BUY] → unified timeline (docs 006 §6 History;
 * docs 004 §B). Session-gated; reads through the app-data backend.
 */
export const dynamic = "force-dynamic";

const FILTERS: TransactionFilter[] = [
  "DEPOSIT",
  "WITHDRAWAL",
  "BUY",
  "SELL",
  "FEE",
  "REVERSAL",
  "ADJUSTMENT",
];

export async function GET(request: Request) {
  return handle(async () => {
    const res = await requireSession();
    if ("response" in res) return res.response;

    const raw = new URL(request.url).searchParams.get("filter");
    const filter = raw && FILTERS.includes(raw as TransactionFilter)
      ? (raw as TransactionFilter)
      : undefined;

    const appData = await getAppDataBackend();
    const items = await appData.getTransactions(
      res.session.customer,
      { verified: res.session.kycStatus === "VERIFIED" },
      filter,
    );
    return jsonOk({ items });
  });
}
