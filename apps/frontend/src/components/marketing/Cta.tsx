import Link from "next/link";
import { cn } from "@/lib/cn";
import { ctaStyles, type CtaVariant, type CtaSize } from "@/lib/marketing/ui";

/**
 * Server-rendered CTA link (zero client JS). Visually identical to the app's
 * gold/outline buttons via the shared ctaStyles helper.
 */
export function Cta({
  href,
  variant = "gold",
  size = "lg",
  fullWidth = false,
  leftIcon,
  className,
  children,
  "aria-label": ariaLabel,
}: {
  href: string;
  variant?: CtaVariant;
  size?: CtaSize;
  fullWidth?: boolean;
  leftIcon?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
  "aria-label"?: string;
}) {
  return (
    <Link
      href={href}
      aria-label={ariaLabel}
      className={cn(ctaStyles(variant, size, fullWidth), className)}
    >
      {leftIcon}
      {children}
    </Link>
  );
}
