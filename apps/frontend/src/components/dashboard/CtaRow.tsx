"use client";

import { useRouter } from "next/navigation";
import { cn } from "@/lib/cn";
import { LinkButton } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { IconArrowDown, IconArrowUp, IconBadge, IconCoins, IconSwap } from "@/components/ui/icons";
import { errorMessageFa } from "@/lib/labels";
import type { AssetProduct, KycStatus, RiskFlagSummary } from "@/lib/types";

interface CtaSpec {
  key: string;
  href: string;
  label: string;
  icon: (p: { size?: number }) => React.ReactNode;
  gold?: boolean;
  /** Canonical error code if disabled; undefined ⇒ enabled. */
  blockedCode?: string;
}

function CtaButton({ cta }: { cta: CtaSpec }) {
  const toast = useToast();
  const Icon = cta.icon;
  const enabled = !cta.blockedCode;

  if (enabled) {
    return (
      <LinkButton
        href={cta.href}
        variant={cta.gold ? "gold" : "soft"}
        size="md"
        className="h-auto flex-col gap-1.5 py-3"
      >
        <Icon size={22} />
        <span className="text-caption">{cta.label}</span>
      </LinkButton>
    );
  }
  return (
    <button
      type="button"
      onClick={() => toast.show(errorMessageFa(cta.blockedCode!), "error")}
      className={cn(
        "flex flex-col items-center gap-1.5 rounded-md bg-surface-sunken py-3 text-ink-faint",
        "opacity-70",
      )}
      aria-disabled
    >
      <Icon size={22} />
      <span className="text-caption">{cta.label}</span>
    </button>
  );
}

/** Primary CTA grid with explicit gating (docs 004 §A.3). */
export function CtaRow({
  kyc,
  risk,
  asset,
  spendableRial,
  spendableGoldBase,
  bankVerified,
}: {
  kyc: KycStatus;
  risk: RiskFlagSummary;
  asset: AssetProduct;
  spendableRial: number;
  spendableGoldBase: number;
  bankVerified: boolean;
}) {
  const router = useRouter();
  const kycOk = kyc.status === "VERIFIED";

  if (!kycOk) {
    // Soft lock: surface the single corrective action prominently.
    return (
      <button
        type="button"
        onClick={() => router.push("/app/kyc")}
        className="flex w-full items-center justify-between gap-3 rounded-lg border border-warn/40 bg-warn-bg px-4 py-3.5 text-right"
      >
        <span className="flex items-center gap-2.5">
          <IconBadge size={22} className="text-warn" />
          <span>
            <span className="block text-body font-semibold text-ink">احراز هویت را کامل کنید</span>
            <span className="block text-caption text-ink-muted">
              برای خرید، فروش و واریز ابتدا باید احراز هویت شوید.
            </span>
          </span>
        </span>
        <span aria-hidden className="text-warn">‹</span>
      </button>
    );
  }

  const ctas: CtaSpec[] = [
    {
      key: "buy",
      href: "/app/buy",
      label: "خرید طلا",
      icon: IconCoins,
      gold: true,
      blockedCode: !asset.isTradable
        ? "ASSET_NOT_TRADABLE"
        : risk.blocked
          ? "RISK_BLOCKED"
          : undefined,
    },
    {
      key: "sell",
      href: "/app/sell",
      label: "فروش طلا",
      icon: IconSwap,
      blockedCode: spendableGoldBase <= 0 ? "INSUFFICIENT_ASSET_BALANCE" : undefined,
    },
    {
      key: "deposit",
      href: "/app/wallet",
      label: "واریز ریال",
      icon: IconArrowDown,
    },
    {
      key: "withdraw",
      href: "/app/wallet",
      label: "برداشت ریال",
      icon: IconArrowUp,
      blockedCode: !bankVerified
        ? "BANK_NOT_VERIFIED"
        : spendableRial <= 0
          ? "INSUFFICIENT_FIAT_BALANCE"
          : undefined,
    },
  ];

  return (
    <div className="grid grid-cols-4 gap-2">
      {ctas.map((c) => (
        <CtaButton key={c.key} cta={c} />
      ))}
    </div>
  );
}
