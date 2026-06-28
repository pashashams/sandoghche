import { getAppDataBackend } from "@/lib/bff/appDataBackend";
import { handle, jsonOk } from "@/lib/bff/routeHelpers";

/**
 * GET /api/price/current → display price (docs 006 §6 Price). Display-only, NOT
 * a settlement quote, and not customer-specific — so it stays ungated. Reads
 * through the app-data backend (mock tick today; price engine in a later phase).
 */
export const dynamic = "force-dynamic";

export async function GET() {
  return handle(async () => {
    const appData = await getAppDataBackend();
    return jsonOk(await appData.getPrice());
  });
}
