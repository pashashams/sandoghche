import { SubHeader } from "@/components/layout/Headers";
import { KycView } from "@/components/kyc/KycView";
import { mockKyc } from "@/lib/mock";

/** KYC flow (docs 002 §7 `/app/kyc`). Mock-only; no real Shahkar lookup. */
export default function KycPage() {
  return (
    <div>
      <SubHeader title="احراز هویت" />
      <KycView kyc={mockKyc} />
    </div>
  );
}
