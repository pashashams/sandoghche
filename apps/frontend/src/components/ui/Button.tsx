"use client";

import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

export type ButtonVariant =
  | "gold" // trade CTA + gold identity ONLY
  | "solid" // primary neutral (ink)
  | "outline"
  | "ghost"
  | "soft"
  | "danger";

export type ButtonSize = "sm" | "md" | "lg" | "icon";

const variantClasses: Record<ButtonVariant, string> = {
  gold: "bg-gold-500 text-on-gold hover:bg-gold-400 active:bg-gold-600 shadow-[var(--shadow-xs)]",
  solid: "bg-ink text-surface hover:opacity-90 active:opacity-100",
  outline: "border border-border-strong text-ink bg-surface hover:bg-surface-sunken",
  ghost: "text-ink hover:bg-surface-sunken",
  soft: "bg-surface-sunken text-ink hover:bg-neutral-bg",
  danger: "bg-debit-bg text-debit hover:brightness-95 border border-transparent",
};

const sizeClasses: Record<ButtonSize, string> = {
  // Touch targets ≥ 44px (docs 002 §4, §6).
  sm: "h-9 px-3 text-caption rounded-md gap-1.5",
  md: "h-11 px-4 text-body rounded-md gap-2",
  lg: "h-13 px-5 text-body rounded-lg gap-2",
  icon: "h-11 w-11 rounded-md",
};

export function buttonStyles(
  variant: ButtonVariant = "solid",
  size: ButtonSize = "md",
  fullWidth = false,
): string {
  return cn(
    "inline-flex select-none items-center justify-center font-semibold",
    "transition-[background,opacity,transform] duration-150 ease-[cubic-bezier(0.2,0,0,1)]",
    "disabled:cursor-not-allowed disabled:opacity-50 active:scale-[0.99]",
    variantClasses[variant],
    sizeClasses[size],
    fullWidth && "w-full",
  );
}

function Spinner() {
  return (
    <span
      aria-hidden
      className="inline-block size-4 animate-spin rounded-full border-2 border-current border-t-transparent"
    />
  );
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  loading?: boolean;
  leftIcon?: ReactNode;
}

/** Button that locks while loading (anti double-submit, docs 002 §4). */
export function Button({
  variant = "solid",
  size = "md",
  fullWidth = false,
  loading = false,
  leftIcon,
  disabled,
  children,
  className,
  type = "button",
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(buttonStyles(variant, size, fullWidth), className)}
      {...rest}
    >
      {loading ? <Spinner /> : leftIcon}
      {children}
    </button>
  );
}

/** A Next.js link styled as a button (for CTA navigation). */
export function LinkButton({
  href,
  variant = "solid",
  size = "md",
  fullWidth = false,
  leftIcon,
  children,
  className,
}: {
  href: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  leftIcon?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link href={href} className={cn(buttonStyles(variant, size, fullWidth), className)}>
      {leftIcon}
      {children}
    </Link>
  );
}
