"use client";

import Link from "next/link";
import { Chip } from "@/components/ui/Badge";
import { KycChip } from "@/components/dashboard/KycChip";
import { IconBadge } from "@/components/ui/icons";
import { useSession } from "./SessionProvider";
import type { KycStatus } from "@/lib/types";

/**
 * Session-aware KYC chip for the dashboard header. Shows the real KYC state when
 * authenticated, a sign-in prompt when not, and falls back to the (mock) chip
 * while the session loads — so the header never flickers an empty space.
 */
export function SessionKycChip({
  fallback,
  className,
}: {
  fallback: KycStatus;
  className?: string;
}) {
  const session = useSession();

  if (session.loading) return <KycChip kyc={fallback} className={className} />;

  if (!session.authenticated) {
    return (
      <Link href="/app/login" aria-label="ورود به حساب">
        <Chip tone="warn" leftIcon={<IconBadge size={14} />} className={className}>
          ورود به حساب
        </Chip>
      </Link>
    );
  }

  const kyc: KycStatus = {
    status: session.kyc_status ?? "UNVERIFIED",
    tier: session.kyc_tier ?? "T0",
  };
  return <KycChip kyc={kyc} className={className} />;
}
