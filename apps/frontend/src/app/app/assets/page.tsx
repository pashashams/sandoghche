import { SubHeader } from "@/components/layout/Headers";
import { AssetsView } from "@/components/assets/AssetsView";

/** Gold assets (docs 002 §7 `/app/assets`): balance, day value, history. */
export default function AssetsPage() {
  return (
    <div>
      <SubHeader title="دارایی طلا" subtitle="طلای آب‌شده ۱۸ عیار" />
      <AssetsView />
    </div>
  );
}
