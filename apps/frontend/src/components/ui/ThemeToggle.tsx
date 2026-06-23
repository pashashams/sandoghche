"use client";

import { useCallback, useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { IconSun, IconMoon } from "@/components/ui/icons";

/**
 * Light/Dark theme toggle. The initial theme is set before paint by the inline
 * script in the root layout (reads localStorage, else system preference), so
 * this component only flips it. State starts `null` (matching SSR) and is read
 * from the DOM after mount to avoid a hydration mismatch.
 */

type Theme = "light" | "dark";
const STORAGE_KEY = "theme";
const SYNC_EVENT = "sandoghche:themechange";

function currentTheme(): Theme {
  if (typeof document === "undefined") return "light";
  return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
}

export function ThemeToggle({
  variant = "icon",
  className,
}: {
  variant?: "icon" | "labeled";
  className?: string;
}) {
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    setTheme(currentTheme());
    const sync = () => setTheme(currentTheme());
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) sync();
    };
    window.addEventListener(SYNC_EVENT, sync);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(SYNC_EVENT, sync);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const toggle = useCallback(() => {
    const next: Theme = (theme ?? currentTheme()) === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* storage may be unavailable (private mode) — theme still applies for the session */
    }
    setTheme(next);
    window.dispatchEvent(new Event(SYNC_EVENT));
  }, [theme]);

  // Before mount `theme` is null → treat as light (matches SSR's default markup).
  const isDark = theme === "dark";
  const switchLabel = isDark ? "تغییر به حالت روشن" : "تغییر به حالت تاریک";
  const Icon = isDark ? IconSun : IconMoon;

  if (variant === "labeled") {
    return (
      <button
        type="button"
        onClick={toggle}
        role="switch"
        aria-checked={isDark}
        aria-label="حالت تاریک"
        className={cn(
          "flex w-full items-center justify-between gap-3 rounded-md px-3 py-3 text-start hover:bg-surface-sunken",
          className,
        )}
      >
        <span className="flex items-center gap-2.5 text-body font-medium text-ink">
          <IconMoon size={20} className="text-ink-muted" />
          حالت تاریک
        </span>
        <span
          aria-hidden
          className={cn(
            "relative h-6 w-11 shrink-0 rounded-full transition-colors duration-200",
            isDark ? "bg-gold-500" : "bg-border-strong",
          )}
        >
          <span
            className={cn(
              "absolute top-0.5 start-0.5 size-5 rounded-full bg-surface shadow-[var(--shadow-sm)] transition-transform duration-200",
              isDark ? "-translate-x-5" : "translate-x-0",
            )}
          />
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={switchLabel}
      title={switchLabel}
      className={cn(
        "grid size-10 place-items-center rounded-full text-ink-muted transition-colors hover:bg-surface-sunken hover:text-ink",
        className,
      )}
    >
      <Icon size={20} />
    </button>
  );
}
