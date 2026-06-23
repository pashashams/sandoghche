"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { NAV_LINKS } from "@/lib/marketing/content";
import { appEntry } from "@/lib/marketing/routes";
import { Cta } from "./Cta";
import { IconChest, IconMenu } from "./icons";
import { IconClose } from "@/components/ui/icons";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

function Wordmark({ onClick }: { onClick?: () => void }) {
  return (
    <Link
      href="/"
      onClick={onClick}
      aria-label="صندوقچه — خانه"
      className="flex items-center gap-2 rounded-md text-ink"
    >
      <span className="grid size-9 place-items-center rounded-md bg-gold-50 text-gold-700 ring-1 ring-gold-200/70">
        <IconChest size={22} />
      </span>
      <span className="text-h2 font-extrabold">صندوقچه</span>
    </Link>
  );
}

export function MarketingHeader() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // Close the mobile menu whenever the route changes.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Escape to close + lock body scroll while the menu is open.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-5 sm:px-6 lg:px-8">
        <Wordmark />

        {/* Desktop navigation */}
        <nav aria-label="ناوبری اصلی" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href;
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "inline-flex h-9 items-center rounded-md px-3 text-body font-medium transition-colors",
                      active
                        ? "text-ink bg-surface-sunken"
                        : "text-ink-muted hover:text-ink hover:bg-surface-sunken",
                    )}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Desktop CTAs */}
        <div className="hidden items-center gap-2 lg:flex">
          <ThemeToggle className="me-1" />
          <Cta href={appEntry("marketing_header_login")} variant="outline" size="md">
            ورود به صندوقچه
          </Cta>
          <Cta href={appEntry("marketing_header_start")} variant="gold" size="md">
            شروع سرمایه‌گذاری
          </Cta>
        </div>

        {/* Mobile controls */}
        <div className="flex items-center gap-1 lg:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "بستن منو" : "باز کردن منو"}
            className="grid size-11 place-items-center rounded-md text-ink hover:bg-surface-sunken"
          >
            {open ? <IconClose size={24} /> : <IconMenu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile menu panel */}
      {open && (
        <div className="lg:hidden">
          <button
            type="button"
            aria-hidden
            tabIndex={-1}
            onClick={() => setOpen(false)}
            className="fixed inset-0 top-16 z-30 bg-ink/30 backdrop-blur-sm"
          />
          <div
            id="mobile-menu"
            className="relative z-40 border-b border-border bg-surface shadow-[var(--shadow-md)]"
          >
            <nav aria-label="ناوبری موبایل" className="mx-auto w-full max-w-6xl px-5 py-3 sm:px-6">
              <ul className="flex flex-col">
                {NAV_LINKS.map((link) => {
                  const active = pathname === link.href;
                  return (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "flex h-12 items-center rounded-md px-3 text-body font-medium",
                          active ? "text-ink bg-surface-sunken" : "text-ink hover:bg-surface-sunken",
                        )}
                      >
                        {link.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
              <div className="mt-2 border-t border-border pt-2">
                <ThemeToggle variant="labeled" />
              </div>
              <div className="mt-1 flex flex-col gap-2 border-t border-border pt-3">
                <Cta href={appEntry("marketing_menu_login")} variant="outline" size="lg" fullWidth>
                  ورود به صندوقچه
                </Cta>
                <Cta href={appEntry("marketing_menu_start")} variant="gold" size="lg" fullWidth>
                  شروع سرمایه‌گذاری
                </Cta>
              </div>
            </nav>
          </div>
        </div>
      )}
    </header>
  );
}
