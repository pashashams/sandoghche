import { SubHeader } from "@/components/layout/Headers";
import { WalletPanel } from "@/components/wallet/WalletPanel";

/** Rial wallet (docs 002 §7 `/app/wallet`). Real balance + deposits/withdrawals. */
export default function WalletPage() {
  return (
    <div>
      <SubHeader title="کیف پول ریالی" />
      <WalletPanel />
    </div>
  );
}
