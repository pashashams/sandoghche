"use client";

import { createContext, useContext, useState } from "react";
import { cn } from "@/lib/cn";

/**
 * Balance privacy (docs 004 §A.6). The hidden flag lives in memory for the
 * session only — never persisted to localStorage, so no balance survives on the
 * device. P4 may move this to the Device Session server-side.
 */
interface BalanceVisibilityApi {
  hidden: boolean;
  toggle: () => void;
}

const Ctx = createContext<BalanceVisibilityApi | null>(null);

export function BalanceVisibilityProvider({ children }: { children: React.ReactNode }) {
  const [hidden, setHidden] = useState(false);
  return (
    <Ctx.Provider value={{ hidden, toggle: () => setHidden((h) => !h) }}>
      {children}
    </Ctx.Provider>
  );
}

export function useBalanceVisibility(): BalanceVisibilityApi {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useBalanceVisibility must be used within provider");
  return ctx;
}

/** Wrap a sensitive value; blurs (optionally) when balances are hidden. */
export function Hideable({ children, className }: { children: React.ReactNode; className?: string }) {
  const { hidden } = useBalanceVisibility();
  return (
    <span
      className={cn(
        "inline-flex transition-[filter] duration-200",
        hidden && "pointer-events-none select-none blur-[7px]",
        className,
      )}
      aria-hidden={hidden || undefined}
    >
      {children}
    </span>
  );
}
