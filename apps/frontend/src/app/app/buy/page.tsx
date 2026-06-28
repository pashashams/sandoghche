import { SubHeader } from "@/components/layout/Headers";
import { BuyPanel } from "@/components/buy/BuyPanel";

/**
 * Buy gold (docs 002 §7 `/app/buy`). Phase 6A: a real backend-locked quote
 * preview (price engine + quote lock). No order/payment/ledger effect — placing
 * an order is a later phase.
 */
export default function BuyPage() {
  return (
    <div>
      <SubHeader title="خرید طلا" subtitle="طلای ۱۸ عیار آب‌شده" />
      <BuyPanel />
    </div>
  );
}
