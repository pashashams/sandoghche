import { SubHeader } from "@/components/layout/Headers";
import { KycPanel } from "@/components/kyc/KycPanel";

/** KYC flow (docs 002 §7 `/app/kyc`). BFF-backed identity; mock Shahkar provider. */
export default function KycPage() {
  return (
    <div>
      <SubHeader title="احراز هویت" />
      <KycPanel />
    </div>
  );
}
