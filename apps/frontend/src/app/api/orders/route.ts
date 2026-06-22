import { NextResponse } from "next/server";
import { ok } from "@/lib/bff/envelope";
import { mockOrders } from "@/lib/mock";

/**
 * BFF: GET /api/orders → trade order history (docs 006 §6 History). P3 mock;
 * P7/P8 proxies `trade.list_orders`. Internal ledger keys are not exposed (§8).
 */
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(ok({ orders: mockOrders }));
}
