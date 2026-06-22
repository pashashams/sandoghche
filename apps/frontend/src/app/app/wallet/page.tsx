import { SubHeader } from "@/components/layout/Headers";
import { WalletView } from "@/components/wallet/WalletView";
import { mockPayments, mockWallet, mockWithdrawals } from "@/lib/mock";

/** Rial wallet (docs 002 §7 `/app/wallet`). Mock balances, deposits, withdrawals. */
export default function WalletPage() {
  return (
    <div>
      <SubHeader title="کیف پول ریالی" />
      <WalletView wallet={mockWallet} deposits={mockPayments} withdrawals={mockWithdrawals} />
    </div>
  );
}
