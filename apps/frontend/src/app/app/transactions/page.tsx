import { SubHeader } from "@/components/layout/Headers";
import { TransactionsPanel } from "@/components/transactions/TransactionsPanel";

/**
 * Unified transactions screen (docs 004 §B, docs 002 §7). Read-only view over
 * both ledgers + order/payment/withdrawal headers.
 */
export default function TransactionsPage() {
  return (
    <div>
      <SubHeader title="تراکنش‌ها" subtitle="نمای یکپارچه‌ی دفتر تراکنش" />
      <TransactionsPanel />
    </div>
  );
}
