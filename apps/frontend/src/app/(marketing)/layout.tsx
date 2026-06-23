import { MarketingHeader } from "@/components/marketing/MarketingHeader";
import { MarketingFooter } from "@/components/marketing/MarketingFooter";
import { MobileStickyCTA } from "@/components/marketing/MobileStickyCTA";

/**
 * Public marketing shell — distinct from the authenticated app shell
 * (src/app/app/layout.tsx, a 480px phone frame). This is a full-width editorial
 * layout on the warm ivory page surface (white cards sit on top), with the
 * public header/footer and a mobile sticky CTA. Anonymous users only.
 */
export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-page">
      <MarketingHeader />
      <main className="flex-1">{children}</main>
      <MarketingFooter />
      <MobileStickyCTA />
    </div>
  );
}
