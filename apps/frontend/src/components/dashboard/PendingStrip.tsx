import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { IconClock } from "@/components/ui/icons";
import { toPersianDigits } from "@/lib/format";

interface PendingStat {
  href: string;
  label: string;
  count: number;
}

/** Pending strip (docs 004 §A.1, Card 5): counts of in-flight activity. */
export function PendingStrip({
  ordersCount,
  depositsCount,
  withdrawalsCount,
}: {
  ordersCount: number;
  depositsCount: number;
  withdrawalsCount: number;
}) {
  const stats: PendingStat[] = [
    { href: "/app/orders", label: "سفارش در جریان", count: ordersCount },
    { href: "/app/wallet", label: "واریز در انتظار", count: depositsCount },
    { href: "/app/wallet", label: "برداشت در انتظار", count: withdrawalsCount },
  ];
  const total = ordersCount + depositsCount + withdrawalsCount;
  if (total === 0) return null;

  return (
    <Card padded={false} className="overflow-hidden">
      <div className="flex items-center gap-2 border-b border-border bg-surface-sunken px-4 py-2.5">
        <IconClock size={18} className="text-warn" />
        <p className="text-caption font-medium text-ink">فعالیت در جریان</p>
      </div>
      <div className="grid grid-cols-3 divide-x divide-border [direction:rtl]">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className="flex flex-col items-center gap-0.5 px-2 py-3 text-center hover:bg-surface-sunken"
          >
            <span className="nums text-h1 font-bold text-ink">{toPersianDigits(s.count)}</span>
            <span className="text-[0.7rem] text-ink-muted">{s.label}</span>
          </Link>
        ))}
      </div>
    </Card>
  );
}
