"use client";

import { useState } from "react";
import { TransactionRow } from "./TransactionRow";
import { ReceiptSheet } from "./ReceiptSheet";
import type { TransactionItem } from "@/lib/types";

/** A list of transactions sharing one receipt sheet. Reused across screens. */
export function TransactionList({
  items,
  nowIso,
}: {
  items: TransactionItem[];
  nowIso: string;
}) {
  const [selected, setSelected] = useState<TransactionItem | null>(null);
  return (
    <>
      <div className="divide-y divide-border">
        {items.map((tx) => (
          <TransactionRow key={tx.id} tx={tx} nowIso={nowIso} onOpen={setSelected} />
        ))}
      </div>
      <ReceiptSheet tx={selected} onClose={() => setSelected(null)} />
    </>
  );
}
