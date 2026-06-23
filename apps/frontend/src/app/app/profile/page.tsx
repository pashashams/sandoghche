import { SubHeader } from "@/components/layout/Headers";
import { ProfilePanel } from "@/components/profile/ProfilePanel";

/** Profile + bank accounts (docs 002 §7 `/app/profile`). BFF-backed identity. */
export default function ProfilePage() {
  return (
    <div>
      <SubHeader title="پروفایل" />
      <ProfilePanel />
    </div>
  );
}
