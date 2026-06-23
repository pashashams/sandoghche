import { pageMetadata } from "@/lib/marketing/seo";
import { Section, Container, SectionHeading } from "@/components/marketing/Section";
import { Cta } from "@/components/marketing/Cta";
import { MetalCard, IconTile, Bullet } from "@/components/marketing/MetalCard";
import { ProductLandingCard } from "@/components/marketing/ProductLandingCard";
import { PricePreviewCard } from "@/components/marketing/PricePreviewCard";
import { CtaBand } from "@/components/marketing/CtaBand";
import { IconScale, IconChartLine, IconTruck } from "@/components/marketing/icons";
import {
  IconList,
  IconCoins,
  IconRefresh,
  IconAlert,
  IconCheck,
  IconDoc,
  IconChevronLeft,
} from "@/components/ui/icons";
import { appEntry, MARKETING_ROUTES } from "@/lib/marketing/routes";
import { DISCLAIMERS, PRODUCTS } from "@/lib/marketing/content";
import { toPersianDigits } from "@/lib/format";
import { MIN_ORDER_TOMAN, formatToman } from "@/lib/marketing/prices";

export const metadata = pageMetadata({
  title: "طلای ۱۸ عیار",
  description:
    "پس‌انداز در طلای ۱۸ عیار آب‌شده به‌صورت وزنی و دقیق تا میلی‌گرم، با نقدشوندگی بالا و کارمزد روشن.",
  path: "/gold",
});

const GOLD = PRODUCTS.gold;

/** Small key/value chip used in the hero highlight strip. */
function HeroStat({ value, label }: { value: React.ReactNode; label: string }) {
  return (
    <div className="rounded-md border border-border bg-surface px-4 py-3 text-center shadow-[var(--shadow-xs)]">
      <div className="text-body font-extrabold text-ink">{value}</div>
      <div className="mt-1 text-caption text-ink-muted">{label}</div>
    </div>
  );
}

/** Plain bordered detail card with an icon tile, title and body. */
function DetailCard({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-full flex-col rounded-lg border border-border bg-surface p-5 shadow-[var(--shadow-xs)]">
      <IconTile tone="gold">{icon}</IconTile>
      <h3 className="mt-4 text-body font-bold text-ink">{title}</h3>
      <p className="mt-1.5 text-caption leading-6 text-ink-muted">{children}</p>
    </div>
  );
}

const CUSTODY_POINTS = [
  {
    icon: <IconScale size={22} />,
    title: "ثبت وزنی، نه ریالی",
    desc: "دارایی شما به‌جای مبلغ، بر اساس وزن طلای ۱۸ عیار آب‌شده نگهداری می‌شود؛ پس‌انداز شما همان «گرم طلا» است.",
  },
  {
    icon: <IconCoins size={22} />,
    title: "دقت تا میلی‌گرم",
    desc: "وزن دارایی تا میلی‌گرم ثبت و نمایش داده می‌شود؛ کسری‌های کوچک هم دقیق و بدون گرد کردن به نفع یا ضرر شما باقی می‌مانند.",
  },
  {
    icon: <IconList size={22} />,
    title: "دفترکل تغییرناپذیر",
    desc: "هر خرید و فروش یک‌بار و برای همیشه در دفترکل ثبت می‌شود و موجودی وزنی شما از روی همین دفتر محاسبه می‌گردد.",
  },
];

const WHY_GOLD = [
  {
    icon: <IconRefresh size={22} />,
    title: "نقدشوندگی بالا",
    desc: "هر زمان بخواهید می‌توانید بخشی یا همهٔ طلای خود را بفروشید و مبلغ آن به کیف پول ریالی شما اضافه شود.",
  },
  {
    icon: <IconChartLine size={22} />,
    title: "پیگیری شفاف ارزش",
    desc: "موجودی وزنی، ارزش تقریبی و تاریخچهٔ تراکنش‌ها را در وب‌اپ به‌صورت لحظه‌ای دنبال می‌کنید.",
  },
  {
    icon: <IconTruck size={22} />,
    title: "امکان تحویل فیزیکی",
    desc: "در صورت فعال‌بودن این قابلیت، می‌توانید برای دارایی خود درخواست تحویل فیزیکی ثبت کنید.",
  },
];

export default function GoldPage() {
  return (
    <>
      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section aria-label="معرفی طلای ۱۸ عیار" className="relative overflow-hidden">
        <Container className="pb-16 pt-12 sm:pt-16 lg:pb-24 lg:pt-20">
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-10">
            {/* Copy */}
            <div>
              <SectionHeading
                as="h1"
                eyebrow="طلای ۱۸ عیار"
                title="پس‌انداز در طلای ۱۸ عیار، وزنی و دقیق"
                lead={GOLD.tagline}
              />

              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <Cta href={appEntry("marketing_gold_hero")} variant="gold" size="lg">
                  شروع پس‌انداز طلا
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

              <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
                <HeroStat
                  value={
                    <>
                      <bdi className="nums" dir="ltr">
                        ۱۸
                      </bdi>{" "}
                      عیار
                    </>
                  }
                  label="طلای آب‌شده"
                />
                <HeroStat
                  value={
                    <>
                      <bdi className="nums" dir="ltr">
                        {formatToman(MIN_ORDER_TOMAN)}
                      </bdi>{" "}
                      تومان
                    </>
                  }
                  label="شروع از"
                />
                <HeroStat value="میلی‌گرم" label="دقت ثبت وزن" />
              </div>
            </div>

            {/* Visual */}
            <div className="relative">
              <div aria-hidden className="brand-glow pointer-events-none absolute inset-0 -z-10" />
              <div className="mx-auto w-full max-w-sm lg:mx-0 lg:ms-auto">
                <MetalCard metal="gold" className="p-6">
                  <div className="flex items-center gap-3">
                    <IconTile tone="gold">
                      <IconCoins size={22} />
                    </IconTile>
                    <div>
                      <div className="text-body font-extrabold text-ink">{GOLD.name}</div>
                      <div className="text-caption text-ink-muted">پشتوانهٔ طلای آب‌شده</div>
                    </div>
                  </div>

                  <div className="mt-5 rounded-md bg-surface-sunken px-4 py-3">
                    <div className="text-caption text-ink-muted">نمونه موجودی وزنی شما</div>
                    <div className="mt-1 flex items-baseline gap-1.5">
                      <bdi className="nums text-numeric-xl font-extrabold text-ink" dir="ltr">
                        {toPersianDigits("2٫450")}
                      </bdi>
                      <span className="text-body font-semibold text-ink-muted">گرم</span>
                    </div>
                    <div className="mt-0.5 text-caption text-ink-faint">
                      معادل{" "}
                      <bdi className="nums" dir="ltr">
                        {toPersianDigits("2٬450")}
                      </bdi>{" "}
                      میلی‌گرم
                    </div>
                  </div>

                  <PricePreviewCard className="mt-4 border-0 p-0 shadow-none" />
                </MetalCard>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* ── Product + benefits ───────────────────────────────────────────── */}
      <Section tone="sunken" ariaLabel="مزایای پس‌انداز طلا">
        <SectionHeading
          eyebrow="چرا طلا"
          title="طلایی که گرم‌به‌گرم برای شما ثبت می‌شود"
          lead="با مبالغ کوچک شروع کنید، دارایی‌تان را به‌صورت وزنی دنبال کنید و هر زمان خواستید بفروشید."
        />
        <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_1.05fr] lg:items-start">
          <ProductLandingCard metal="gold" />
          <div className="grid gap-5 sm:grid-cols-3 lg:grid-cols-1">
            {WHY_GOLD.map((item) => (
              <DetailCard key={item.title} icon={item.icon} title={item.title}>
                {item.desc}
              </DetailCard>
            ))}
          </div>
        </div>
      </Section>

      {/* ── How gold is held ─────────────────────────────────────────────── */}
      <Section ariaLabel="نگهداری طلا در صندوقچه">
        <SectionHeading
          eyebrow="نگهداری دارایی"
          title="طلا چطور در صندوقچه نگهداری می‌شود"
          lead="پس‌انداز شما به‌جای یک عدد ریالی، به‌صورت وزن طلای ۱۸ عیار آب‌شده ثبت و در دفترکل تغییرناپذیر نگهداری می‌شود."
        />

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {CUSTODY_POINTS.map((point) => (
            <DetailCard key={point.title} icon={point.icon} title={point.title}>
              {point.desc}
            </DetailCard>
          ))}
        </div>

        <MetalCard metal="gold" className="mt-6 p-6">
          <h3 className="text-body font-bold text-ink">از خرید تا ثبت در دارایی شما</h3>
          <ul className="mt-4 flex flex-col gap-2.5">
            <Bullet tone="gold">
              مبلغ یا وزن دلخواه را انتخاب می‌کنید و سفارش با قیمت لحظهٔ ثبت، در وب‌اپ نهایی می‌شود.
            </Bullet>
            <Bullet tone="gold">
              وزن خریداری‌شده تا میلی‌گرم محاسبه و به‌صورت «گرم طلا» در دارایی شما افزوده می‌شود.
            </Bullet>
            <Bullet tone="gold">
              همین تراکنش در دفترکل ثبت می‌شود؛ موجودی و تاریخچهٔ شما همیشه قابل پیگیری است.
            </Bullet>
          </ul>
        </MetalCard>
      </Section>

      {/* ── Risk + fees notes ────────────────────────────────────────────── */}
      <Section tone="sunken" ariaLabel="ریسک و کارمزد طلا">
        <SectionHeading
          eyebrow="پیش از شروع بدانید"
          title="نوسان قیمت و کارمزد، شفاف و روشن"
          lead="پس‌انداز در طلا با نوسان قیمت همراه است و هیچ بازدهی تضمین‌شده‌ای ندارد. مهم است که پیش از تصمیم، تصویر کامل را ببینید."
        />

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <div className="flex h-full flex-col rounded-lg border border-border bg-surface p-6 shadow-[var(--shadow-xs)]">
            <div className="flex items-start gap-3">
              <IconTile tone="neutral">
                <IconAlert size={22} className="text-warn" />
              </IconTile>
              <div>
                <h3 className="text-body font-bold text-ink">نوسان قیمت طلا</h3>
                <p className="mt-1.5 text-caption leading-6 text-ink-muted">{GOLD.risk}</p>
              </div>
            </div>
            <div className="mt-4 flex items-start gap-2 rounded-md bg-warn-bg/70 px-3 py-2.5">
              <IconAlert size={17} className="mt-0.5 shrink-0 text-warn" />
              <p className="text-caption leading-6 text-ink">{DISCLAIMERS.risk}</p>
            </div>
            <div className="mt-auto pt-5">
              <Cta
                href={MARKETING_ROUTES.risks}
                variant="outline"
                size="md"
                leftIcon={<IconChevronLeft size={18} />}
              >
                خواندن افشای ریسک
              </Cta>
            </div>
          </div>

          <div className="flex h-full flex-col rounded-lg border border-border bg-surface p-6 shadow-[var(--shadow-xs)]">
            <div className="flex items-start gap-3">
              <IconTile tone="gold">
                <IconDoc size={22} />
              </IconTile>
              <div>
                <h3 className="text-body font-bold text-ink">کارمزد روشن</h3>
                <p className="mt-1.5 text-caption leading-6 text-ink-muted">
                  کارمزد هر سفارش پیش از تأیید نهایی، به‌همراه مبلغ کل، به‌صورت شفاف نمایش داده
                  می‌شود؛ هیچ هزینهٔ پنهانی در کار نیست.
                </p>
              </div>
            </div>
            <ul className="mt-4 flex flex-col gap-2">
              <li className="flex items-start gap-2 text-caption leading-6 text-ink">
                <IconCheck size={16} className="mt-[3px] shrink-0 text-ink-muted" />
                <span>کارمزد و مبلغ نهایی را پیش از پرداخت می‌بینید.</span>
              </li>
              <li className="flex items-start gap-2 text-caption leading-6 text-ink">
                <IconCheck size={16} className="mt-[3px] shrink-0 text-ink-muted" />
                <span>قیمت سفارش هنگام ثبت در وب‌اپ قفل می‌شود.</span>
              </li>
            </ul>
            <div className="mt-auto pt-5">
              <Cta
                href={MARKETING_ROUTES.fees}
                variant="outline"
                size="md"
                leftIcon={<IconChevronLeft size={18} />}
              >
                دیدن جزئیات کارمزدها
              </Cta>
            </div>
          </div>
        </div>

        <p className="mt-6 max-w-3xl text-caption leading-6 text-ink-faint">{DISCLAIMERS.price}</p>
      </Section>

      {/* ── Closing CTA ──────────────────────────────────────────────────── */}
      <CtaBand
        ariaLabel="شروع پس‌انداز طلا"
        heading="طلای ۱۸ عیار خود را همین حالا شروع کنید"
        sub="با مبالغ کوچک پس‌انداز کنید، دارایی‌تان را گرم‌به‌گرم دنبال کنید و هر زمان خواستید بفروشید."
        primarySource="marketing_gold_final"
        primaryLabel="شروع پس‌انداز طلا"
        secondaryHref={MARKETING_ROUTES.faq}
        secondaryLabel="سوالات متداول"
      />
    </>
  );
}
