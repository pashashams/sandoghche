import { NextResponse } from "next/server";
import { ok } from "@/lib/bff/envelope";
import { mockTransactions } from "@/lib/mock";
import type { TransactionFilter } from "@/lib/types";

/**
 * BFF: GET /api/transactions[?filter=BUY] → unified timeline (docs 006 §6
 * History; docs 004 §B). P3 filters mock data; P8 proxies `ledger.list_transactions`.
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
  const filter = new URL(request.url).searchParams.get("filter");
  const items =
    filter && FILTERS.includes(filter as TransactionFilter)
      ? mockTransactions.filter((t) => t.filter === filter)
      : mockTransactions;
  return NextResponse.json(ok({ items }));
}
