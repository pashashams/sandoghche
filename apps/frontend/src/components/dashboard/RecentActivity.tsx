"use client";

import Link from "next/link";
import { useState } from "react";
import { Card, CardHeader } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/States";
import { IconChevronLeft, IconList } from "@/components/ui/icons";
import { TransactionRow } from "@/components/transactions/TransactionRow";
import { ReceiptSheet } from "@/components/transactions/ReceiptSheet";
import type { TransactionItem } from "@/lib/types";

/** Recent activity (docs 004 §A.1, Card 6): five latest items + link to all. */
export function RecentActivity({
  transactions,
  nowIso,
}: {
  transactions: TransactionItem[];
  nowIso: string;
}) {
  const [selected, setSelected] = useState<TransactionItem | null>(null);

  return (
    <Card>
      <CardHeader
        title="فعالیت اخیر"
        action={
          <Link
            href="/app/transactions"
            className="flex items-center gap-0.5 text-caption font-medium text-gold-700"
          >
            همه تراکنش‌ها
            <IconChevronLeft size={16} />
          </Link>
        }
      />
      {transactions.length === 0 ? (
        <EmptyState
          icon={<IconList size={28} />}
          title="هنوز تراکنشی ندارید"
          description="با اولین واریز یا خرید، فعالیت شما اینجا نمایش داده می‌شود."
        />
      ) : (
        <div className="divide-y divide-border">
          {transactions.map((tx) => (
            <TransactionRow key={tx.id} tx={tx} nowIso={nowIso} onOpen={setSelected} />
          ))}
        </div>
      )}
      <ReceiptSheet tx={selected} onClose={() => setSelected(null)} />
    </Card>
  );
}
