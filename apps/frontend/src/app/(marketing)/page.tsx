import { HeroSection } from "@/components/marketing/HeroSection";
import { TrustStrip } from "@/components/marketing/TrustStrip";
import { InvestmentCalculator } from "@/components/marketing/InvestmentCalculator";
import { HowItWorks } from "@/components/marketing/HowItWorks";
import { ProductCardsSection } from "@/components/marketing/ProductLandingCard";
import { WhySandoghche } from "@/components/marketing/WhySandoghche";
import { AppEntryBridge } from "@/components/marketing/AppEntryBridge";
import { SecurityPreview } from "@/components/marketing/SecurityPreview";
import { FAQSection } from "@/components/marketing/FAQSection";
import { FinalCTA } from "@/components/marketing/FinalCTA";
import { pageMetadata } from "@/lib/marketing/seo";

export const metadata = pageMetadata({
  title: "صندوقچه — پس‌انداز طلا و نقره، ساده و شفاف",
  titleAbsolute: true,
  description:
    "با صندوقچه به‌صورت دیجیتال طلا و نقره بخرید و بفروشید، دارایی خود را به‌صورت وزنی و قابل پیگیری دنبال کنید و با کارمزد روشن پس‌انداز کنید.",
  path: "/",
});

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <TrustStrip />
      <InvestmentCalculator />
      <HowItWorks tone="plain" />
      <ProductCardsSection />
      <WhySandoghche />
      <AppEntryBridge />
      <SecurityPreview />
      <FAQSection />
      <FinalCTA />
    </>
  );
}
