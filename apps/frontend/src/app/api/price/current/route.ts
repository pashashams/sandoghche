import { NextResponse } from "next/server";
import { ok } from "@/lib/bff/envelope";
import { mockPriceQuote } from "@/lib/mock";

/**
 * BFF: GET /api/price/current → display price (docs 006 §6 Price). Display-only,
 * NOT a settlement quote. P3 returns mock; P6 proxies `price.get_current_price`.
 */
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(ok(mockPriceQuote));
}
