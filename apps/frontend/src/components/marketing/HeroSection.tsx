import { Container } from "./Section";
import { Cta } from "./Cta";
import { MarketingDashboardMock } from "./MarketingDashboardMock";
import { PricePreviewCard } from "./PricePreviewCard";
import { appEntry, MARKETING_ROUTES } from "@/lib/marketing/routes";
import { IconChevronLeft } from "@/components/ui/icons";

const TRUST_CHIPS = ["کارمزد روشن", "شروع از مبالغ کوچک", "دفترکل قابل پیگیری"];

export function HeroSection() {
  return (
    <section aria-label="معرفی صندوقچه" className="relative overflow-hidden">
      <Container className="pb-16 pt-12 sm:pt-16 lg:pb-24 lg:pt-20">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-10">
          {/* Copy */}
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-gold-50 px-3 py-1 text-caption font-semibold text-gold-700 ring-1 ring-gold-200/70">
              پس‌انداز طلا و نقره
            </span>
            <h1 className="mt-5 text-balance text-[2rem] font-extrabold leading-[1.2] text-ink sm:text-[2.6rem] lg:text-[3rem]">
              پس‌انداز طلا و نقره، ساده، شفاف و قابل پیگیری
            </h1>
            <p className="mt-5 max-w-xl text-balance text-[1.0625rem] leading-8 text-ink-muted">
              با صندوقچه می‌توانید به‌صورت دیجیتال طلا و نقره بخرید و بفروشید، دارایی
              خود را به‌صورت وزنی و دقیق دنبال کنید و در صورت فعال‌بودن، درخواست تحویل
              فیزیکی بدهید.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Cta href={appEntry("marketing_home_hero")} variant="gold" size="lg">
                شروع سرمایه‌گذاری
              </Cta>
              <Cta
                href={MARKETING_ROUTES.howItWorks}
                variant="outline"
                size="lg"
                leftIcon={<IconChevronLeft size={18} />}
              >
                دیدن نحوهٔ کار
              </Cta>
            </div>

            <ul className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
              {TRUST_CHIPS.map((chip) => (
                <li key={chip} className="flex items-center gap-1.5 text-caption text-ink-muted">
                  <span aria-hidden className="size-1.5 rounded-full bg-gold-500" />
                  {chip}
                </li>
              ))}
            </ul>
          </div>

          {/* Visual */}
          <div className="relative">
            <div aria-hidden className="brand-glow pointer-events-none absolute inset-0 -z-10" />
            <div className="mx-auto flex w-full max-w-sm flex-col items-center gap-4 lg:mx-0 lg:ms-auto">
              <MarketingDashboardMock />
              <PricePreviewCard className="w-full max-w-[20.5rem]" />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
