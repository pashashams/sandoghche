import { CtaBand } from "./CtaBand";
import { MARKETING_ROUTES } from "@/lib/marketing/routes";

/** Closing call-to-action band for the homepage. */
export function FinalCTA() {
  return (
    <CtaBand
      heading="همین حالا صندوقچه را شروع کن"
      sub="با مبالغ کوچک شروع کنید، دارایی‌تان را شفاف دنبال کنید و هر زمان خواستید بفروشید."
      primarySource="marketing_home_final"
      secondaryHref={MARKETING_ROUTES.faq}
      secondaryLabel="سوالات متداول"
    />
  );
}
