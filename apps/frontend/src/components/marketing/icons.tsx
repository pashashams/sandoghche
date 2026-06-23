/**
 * Marketing-only icons. Extends the app's shared stroke-icon set
 * (src/components/ui/icons.tsx) with the few marks the public site needs, plus
 * the صندوقچه brand chest mark. Same stroke language (currentColor, 1.75, round)
 * so the two sets are visually indistinguishable.
 */
import type { ComponentType } from "react";
import {
  type IconProps,
  IconShield,
  IconList,
  IconDoc,
  IconUser,
  IconHeadset,
  IconCoins,
  IconWallet,
} from "@/components/ui/icons";
import type { IconKey } from "@/lib/marketing/content";

function Base({
  size = 22,
  title,
  children,
  ...rest
}: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      {...rest}
    >
      {title ? <title>{title}</title> : null}
      {children}
    </svg>
  );
}

/** صندوقچه — the brand chest mark. */
export const IconChest = (p: IconProps) => (
  <Base {...p}>
    <path d="M4 10.5c0-3.3 3.6-5 8-5s8 1.7 8 5" />
    <rect x="3.5" y="10.5" width="17" height="8.5" rx="1.6" />
    <path d="M3.5 13.8h17" />
    <path d="M12 10.8v3" />
    <rect x="10.6" y="13" width="2.8" height="2.6" rx="0.7" />
  </Base>
);

export const IconMenu = (p: IconProps) => (
  <Base {...p}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </Base>
);

export const IconScale = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 4v16" />
    <path d="M7 20h10" />
    <path d="M4.5 8h15" />
    <path d="M4.5 8 2.5 13a3 3 0 0 0 4 0Z" />
    <path d="M19.5 8 17.5 13a3 3 0 0 0 4 0Z" />
  </Base>
);

export const IconLock = (p: IconProps) => (
  <Base {...p}>
    <rect x="5" y="11" width="14" height="9" rx="2" />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    <circle cx="12" cy="15.3" r="1.1" fill="currentColor" stroke="none" />
  </Base>
);

export const IconPhone = (p: IconProps) => (
  <Base {...p}>
    <rect x="6" y="3.5" width="12" height="17" rx="2" />
    <path d="M10 17.5h4" />
  </Base>
);

export const IconBook = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 6c-1.6-1.2-3.8-1.8-6.5-1.8V18c2.7 0 4.9.6 6.5 1.8 1.6-1.2 3.8-1.8 6.5-1.8V4.2c-2.7 0-4.9.6-6.5 1.8Z" />
    <path d="M12 6v13.8" />
  </Base>
);

export const IconChartLine = (p: IconProps) => (
  <Base {...p}>
    <path d="M4 5v14h16" />
    <path d="M7 15l3.5-4 3 2.5L20 7" />
  </Base>
);

export const IconTruck = (p: IconProps) => (
  <Base {...p}>
    <path d="M3.5 7h10v8.5h-10Z" />
    <path d="M13.5 10.5h3.3l2.7 2.7v2.3h-6Z" />
    <circle cx="7" cy="17.5" r="1.6" />
    <circle cx="16.5" cy="17.5" r="1.6" />
  </Base>
);

export const IconGem = (p: IconProps) => (
  <Base {...p}>
    <path d="M6 4.5h12l3 4.5-9 10-9-10Z" />
    <path d="M3 9h18" />
    <path d="M9 4.5 7.5 9 12 19.5M15 4.5 16.5 9 12 19.5" />
  </Base>
);

/** Map a content IconKey to its icon component (shared set + marketing set). */
export const ICON_BY_KEY: Record<IconKey, ComponentType<IconProps>> = {
  shield: IconShield,
  ledger: IconList,
  receipt: IconDoc,
  id: IconUser,
  support: IconHeadset,
  gold: IconCoins,
  silver: IconGem,
  wallet: IconWallet,
  scale: IconScale,
  lock: IconLock,
  phone: IconPhone,
  book: IconBook,
  chart: IconChartLine,
  delivery: IconTruck,
};
