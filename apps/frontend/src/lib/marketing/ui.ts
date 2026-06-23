import { cn } from "@/lib/cn";

/**
 * Server-safe CTA styling for the marketing site. The app's <Button>/<LinkButton>
 * live in a "use client" module; marketing CTAs are plain server-rendered
 * <Link>s, so we mirror the exact button look here (kept in sync with
 * src/components/ui/Button.tsx) to stay pixel-consistent with the app while
 * shipping zero client JS for navigation.
 */

export type CtaVariant = "gold" | "solid" | "outline" | "ghost";
export type CtaSize = "md" | "lg";

const variantClasses: Record<CtaVariant, string> = {
  // Gold is reserved for the primary "enter the app / trade" intent.
  gold: "bg-gold-500 text-on-gold hover:bg-gold-400 active:bg-gold-600 shadow-[var(--shadow-sm)]",
  solid: "bg-ink text-surface hover:opacity-90 active:opacity-100",
  outline: "border border-border-strong text-ink bg-surface hover:bg-surface-sunken",
  ghost: "text-ink hover:bg-surface-sunken",
};

const sizeClasses: Record<CtaSize, string> = {
  // Touch targets ≥ 44px (docs 002 §4).
  md: "h-11 px-5 text-body rounded-md gap-2",
  lg: "h-13 px-6 text-body rounded-lg gap-2",
};

export function ctaStyles(
  variant: CtaVariant = "gold",
  size: CtaSize = "lg",
  fullWidth = false,
): string {
  return cn(
    "inline-flex select-none items-center justify-center font-semibold",
    "transition-[background,opacity,transform] duration-150 ease-[cubic-bezier(0.2,0,0,1)]",
    "active:scale-[0.99]",
    variantClasses[variant],
    sizeClasses[size],
    fullWidth && "w-full",
  );
}
