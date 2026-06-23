"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { LinkButton } from "@/components/ui/Button";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import {
  IconArrowDown,
  IconArrowUp,
  IconCoins,
  IconHome,
  IconMore,
  IconSwap,
  IconWallet,
} from "@/components/ui/icons";

interface NavItem {
  href: string;
  label: string;
  icon: (p: { size?: number }) => React.ReactNode;
}

const leftItems: NavItem[] = [
  { href: "/app/home", label: "خانه", icon: IconHome },
  { href: "/app/assets", label: "دارایی‌ها", icon: IconCoins },
];
const rightItems: NavItem[] = [
  { href: "/app/wallet", label: "کیف پول", icon: IconWallet },
];

const moreLinks = [
  { href: "/app/orders", label: "سفارش‌ها" },
  { href: "/app/transactions", label: "تراکنش‌ها" },
  { href: "/app/kyc", label: "احراز هویت" },
  { href: "/app/profile", label: "پروفایل" },
  { href: "/app/security", label: "امنیت" },
  { href: "/app/support", label: "پشتیبانی" },
];

function NavLink({ item, active }: { item: NavItem; active: boolean }) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex flex-1 flex-col items-center gap-1 py-2 text-[0.7rem] font-medium",
        active ? "text-gold-700" : "text-ink-muted",
      )}
    >
      <Icon size={23} />
      {item.label}
    </Link>
  );
}

export function BottomNav() {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  const [tradeOpen, setTradeOpen] = useState(false);

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");
  const moreActive = moreLinks.some((l) => isActive(l.href));

  return (
    <>
      <nav
        aria-label="ناوبری اصلی"
        className="fixed inset-x-0 bottom-0 z-40 flex justify-center"
      >
        <div className="relative flex w-full max-w-[var(--container-frame)] items-stretch border-t border-border bg-surface/95 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur">
          {leftItems.map((it) => (
            <NavLink key={it.href} item={it} active={isActive(it.href)} />
          ))}

          {/* Center FAB — trade entrypoint (gold = trade identity). */}
          <div className="flex flex-1 justify-center">
            <button
              type="button"
              onClick={() => setTradeOpen(true)}
              aria-label="خرید و فروش طلا"
              className="-mt-6 grid size-14 place-items-center rounded-full bg-gold-500 text-on-gold shadow-[var(--shadow-md)] ring-4 ring-surface active:scale-95"
            >
              <IconSwap size={26} />
            </button>
          </div>

          {rightItems.map((it) => (
            <NavLink key={it.href} item={it} active={isActive(it.href)} />
          ))}
          <button
            type="button"
            onClick={() => setMoreOpen(true)}
            aria-haspopup="dialog"
            className={cn(
              "flex flex-1 flex-col items-center gap-1 py-2 text-[0.7rem] font-medium",
              moreActive ? "text-gold-700" : "text-ink-muted",
            )}
          >
            <IconMore size={23} />
            بیشتر
          </button>
        </div>
      </nav>

      <BottomSheet open={tradeOpen} onClose={() => setTradeOpen(false)} title="معامله طلا">
        <div className="grid grid-cols-2 gap-3">
          <LinkButton href="/app/buy" variant="gold" size="lg" fullWidth leftIcon={<IconArrowDown size={20} />}>
            خرید طلا
          </LinkButton>
          <LinkButton href="/app/sell" variant="outline" size="lg" fullWidth leftIcon={<IconArrowUp size={20} />}>
            فروش طلا
          </LinkButton>
        </div>
        <p className="mt-3 text-caption text-ink-muted">
          قیمت در لحظه‌ی تأیید قفل می‌شود و تا چند ثانیه معتبر است.
        </p>
      </BottomSheet>

      <BottomSheet open={moreOpen} onClose={() => setMoreOpen(false)} title="بیشتر">
        <ul className="divide-y divide-border">
          {moreLinks.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                onClick={() => setMoreOpen(false)}
                className="flex items-center justify-between py-3.5 text-body text-ink"
              >
                {l.label}
                <span aria-hidden className="text-ink-faint">
                  ‹
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-1 border-t border-border pt-1">
          <ThemeToggle variant="labeled" />
        </div>
      </BottomSheet>
    </>
  );
}
