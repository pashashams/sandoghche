"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/cn";
import { SessionKycChip } from "@/components/session/SessionKycChip";
import { useBalanceVisibility } from "./BalanceVisibility";
import { IconBell, IconChevronRight, IconEye, IconEyeOff } from "@/components/ui/icons";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import type { KycStatus } from "@/lib/types";

/** Home header: greeting, KYC chip, balance-hide toggle, notifications. */
export function AppHeader({
  name,
  kyc,
  notificationCount = 0,
}: {
  name: string;
  kyc: KycStatus;
  notificationCount?: number;
}) {
  const { hidden, toggle } = useBalanceVisibility();
  return (
    <header className="flex items-start justify-between gap-3 px-4 pb-2 pt-5">
      <div className="min-w-0">
        <p className="text-caption text-ink-muted">سلام، خوش آمدید</p>
        <h1 className="truncate text-h1 font-bold text-ink">{name}</h1>
        <SessionKycChip fallback={kyc} className="mt-1.5" />
      </div>
      <div className="flex items-center gap-1">
        <ThemeToggle />
        <button
          type="button"
          onClick={toggle}
          aria-pressed={hidden}
          aria-label={hidden ? "نمایش موجودی‌ها" : "مخفی‌کردن موجودی‌ها"}
          className="grid size-10 place-items-center rounded-full text-ink-muted hover:bg-surface-sunken"
        >
          {hidden ? <IconEyeOff size={21} /> : <IconEye size={21} />}
        </button>
        <Link
          href="/app/support"
          aria-label="اعلان‌ها"
          className="relative grid size-10 place-items-center rounded-full text-ink-muted hover:bg-surface-sunken"
        >
          <IconBell size={21} />
          {notificationCount > 0 && (
            <span className="absolute right-2 top-2 size-2 rounded-full bg-debit ring-2 ring-surface" />
          )}
        </Link>
      </div>
    </header>
  );
}

/** Sub-page header with a back affordance (RTL: chevron points to the start). */
export function SubHeader({
  title,
  subtitle,
  fallbackHref = "/app/home",
  action,
}: {
  title: string;
  subtitle?: string;
  fallbackHref?: string;
  action?: React.ReactNode;
}) {
  const router = useRouter();
  return (
    <header className="sticky top-0 z-30 flex items-center gap-2 border-b border-border bg-surface/95 px-2 py-3 backdrop-blur">
      <button
        type="button"
        aria-label="بازگشت"
        onClick={() => {
          if (window.history.length > 1) router.back();
          else router.push(fallbackHref);
        }}
        className="grid size-10 place-items-center rounded-full text-ink hover:bg-surface-sunken"
      >
        <IconChevronRight size={22} />
      </button>
      <div className={cn("min-w-0 flex-1")}>
        <h1 className="truncate text-h2 font-semibold text-ink">{title}</h1>
        {subtitle && <p className="truncate text-caption text-ink-muted">{subtitle}</p>}
      </div>
      {action}
      <ThemeToggle />
    </header>
  );
}
