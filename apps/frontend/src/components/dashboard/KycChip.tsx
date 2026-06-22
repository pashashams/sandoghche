import Link from "next/link";
import { Chip } from "@/components/ui/Badge";
import { IconBadge } from "@/components/ui/icons";
import type { StatusTone } from "@/lib/labels";
import { kycStatusFa } from "@/lib/labels";
import type { KycStatus } from "@/lib/types";

const kycTone: Record<KycStatus["status"], StatusTone> = {
  VERIFIED: "credit",
  PENDING: "info",
  UNVERIFIED: "warn",
  REJECTED: "debit",
  SUSPENDED: "debit",
};

/** KYC status chip (docs 004 §A.2). Links to the KYC flow unless verified. */
export function KycChip({ kyc, className }: { kyc: KycStatus; className?: string }) {
  const chip = (
    <Chip tone={kycTone[kyc.status]} leftIcon={<IconBadge size={14} />} className={className}>
      احراز هویت: {kycStatusFa[kyc.status]}
    </Chip>
  );
  if (kyc.status === "VERIFIED") return chip;
  return (
    <Link href="/app/kyc" aria-label="تکمیل احراز هویت">
      {chip}
    </Link>
  );
}
