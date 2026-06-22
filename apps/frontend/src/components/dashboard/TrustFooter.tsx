import { TrustNote } from "@/components/ui/Layout";

/** Trust/risk microcopy footer (docs 004 §A.4). Calm, specific, never alarming. */
export function TrustFooter() {
  return (
    <div className="space-y-2 px-1 py-2">
      <TrustNote>قیمت لحظه‌ای است و تا چند ثانیه معتبر می‌ماند.</TrustNote>
      <TrustNote>همه‌ی موجودی‌ها از دفتر تراکنش محاسبه می‌شوند.</TrustNote>
      <TrustNote>برداشت‌ها پس از بررسی انجام می‌شوند.</TrustNote>
      <TrustNote>ارزش طلا تقریبی است و تا لحظه‌ی تسویه قطعی نیست.</TrustNote>
    </div>
  );
}
