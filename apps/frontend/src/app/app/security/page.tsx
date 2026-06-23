import { SubHeader } from "@/components/layout/Headers";
import { SecurityPanel } from "@/components/security/SecurityPanel";

/** Device sessions + activity (docs 002 §7 `/app/security`). BFF-backed identity. */
export default function SecurityPage() {
  return (
    <div>
      <SubHeader title="امنیت" />
      <SecurityPanel />
    </div>
  );
}
