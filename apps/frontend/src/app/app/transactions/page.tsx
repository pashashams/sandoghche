import { SubHeader } from "@/components/layout/Headers";
import { TransactionsView } from "@/components/transactions/TransactionsView";
import { TrustNote } from "@/components/ui/Layout";
import { MOCK_NOW, mockTransactions } from "@/lib/mock";

/**
 * Unified transactions screen (docs 004 §B, docs 002 §7). Read-only view over
 * both ledgers + order/payment/withdrawal headers. Mock-only.
 */
export default function TransactionsPage() {
  return (
    <div>
      <SubHeader title="تراکنش‌ها" subtitle="نمای یکپارچه‌ی دفتر تراکنش" />
      <TransactionsView items={mockTransactions} nowIso={MOCK_NOW} />
      <div className="px-4 pb-4 pt-2">
        <TrustNote>
          مقادیر «محاسباتی» از دفتر تراکنش مشتق می‌شوند؛ علامت + برای واریز و − برای برداشت است.
        </TrustNote>
      </div>
    </div>
  );
}
