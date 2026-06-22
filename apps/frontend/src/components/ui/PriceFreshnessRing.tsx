"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { toPersianDigits } from "@/lib/format";

/**
 * Signature element: a live freshness ring around the gold price. The ring
 * depletes over the quote TTL; under 10s it turns amber (caution); at 0 it goes
 * stale and invites a re-quote. A stale price is NOT an error (docs 004 §A.5) —
 * it simply needs refreshing. The countdown runs only on the client (after
 * mount) so the server/client first paint match.
 */
export function PriceFreshnessRing({
  ttlSeconds,
  children,
  onRefresh,
  size = 92,
}: {
  ttlSeconds: number;
  children: React.ReactNode;
  onRefresh?: () => void;
  size?: number;
}) {
  const [remaining, setRemaining] = useState(ttlSeconds);
  const startedRef = useRef(false);

  useEffect(() => {
    startedRef.current = true;
    setRemaining(ttlSeconds);
    const id = window.setInterval(() => {
      setRemaining((r) => (r <= 0 ? 0 : r - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [ttlSeconds]);

  const stale = remaining <= 0;
  const low = !stale && remaining <= 10;
  const fraction = Math.max(0, Math.min(1, remaining / ttlSeconds));

  const stroke = 5;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const ringColor = stale
    ? "var(--ink-faint)"
    : low
      ? "var(--warn)"
      : "var(--gold-500)";

  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="relative grid place-items-center" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90" aria-hidden>
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--surface-sunken)" strokeWidth={stroke} />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={ringColor}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={c * (1 - fraction)}
            className="transition-[stroke-dashoffset,stroke] duration-1000 ease-linear"
          />
        </svg>
        <div className="absolute inset-0 grid place-items-center text-center">{children}</div>
      </div>
      <p
        className={cn("text-caption", stale ? "text-ink-muted" : low ? "text-warn" : "text-ink-muted")}
        aria-live="polite"
      >
        {stale ? (
          <button
            type="button"
            onClick={onRefresh}
            className="font-medium text-gold-700 underline-offset-2 hover:underline"
          >
            قیمت قدیمی شد — استعلام مجدد
          </button>
        ) : (
          <span className="nums">
            معتبر تا <bdi dir="ltr">{toPersianDigits(remaining)}</bdi> ثانیه
          </span>
        )}
      </p>
    </div>
  );
}
