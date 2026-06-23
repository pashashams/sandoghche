"use client";

import { useEffect, useId, useRef } from "react";
import { cn } from "@/lib/cn";
import { IconClose } from "./icons";

/**
 * Bottom sheet primitive (docs 002 §4). Mounted only when `open`. Closes on
 * Esc / backdrop click, locks body scroll, and respects reduced motion. Used by
 * the confirmation sheet and the receipt detail.
 */
export function BottomSheet({
  open,
  onClose,
  title,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <button
        type="button"
        aria-label="بستن"
        onClick={onClose}
        className="absolute inset-0 bg-ink/40 motion-safe:animate-[fade_0.2s_ease]"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={cn(
          "relative w-full max-w-[var(--container-frame)] rounded-t-xl bg-surface shadow-[var(--shadow-sheet)] outline-none",
          "max-h-[88vh] overflow-y-auto",
          "motion-safe:animate-[sheet-up_0.28s_cubic-bezier(0.2,0,0,1)]",
        )}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-2 border-b border-border bg-surface px-4 pb-3 pt-4">
          <span aria-hidden className="absolute inset-x-0 top-1.5 mx-auto h-1 w-9 rounded-full bg-border-strong" />
          <h2 id={titleId} className="text-h2 font-semibold text-ink">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن"
            className="grid size-9 place-items-center rounded-md text-ink-muted hover:bg-surface-sunken"
          >
            <IconClose size={20} />
          </button>
        </div>
        <div className="px-4 py-4">{children}</div>
        {footer && (
          <div className="sticky bottom-0 border-t border-border bg-surface px-4 py-3">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
