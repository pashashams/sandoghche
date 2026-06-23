import { pageMetadata } from "@/lib/marketing/seo";
import { Section, Container, SectionHeading } from "@/components/marketing/Section";
import { Cta } from "@/components/marketing/Cta";
import { MetalCard, IconTile, Bullet } from "@/components/marketing/MetalCard";
import { ProductLandingCard } from "@/components/marketing/ProductLandingCard";
import { PricePreviewCard } from "@/components/marketing/PricePreviewCard";
import { CtaBand } from "@/components/marketing/CtaBand";
import { IconGem, IconScale, IconChartLine } from "@/components/marketing/icons";
import {
  IconList,
  IconRefresh,
  IconAlert,
  IconCheck,
  IconDoc,
  IconCoins,
  IconChevronLeft,
} from "@/components/ui/icons";
import { appEntry, MARKETING_ROUTES } from "@/lib/marketing/routes";
import { DISCLAIMERS, PRODUCTS } from "@/lib/marketing/content";
import { toPersianDigits } from "@/lib/format";
import { MIN_ORDER_TOMAN, formatToman } from "@/lib/marketing/prices";

export const metadata = pageMetadata({
  title: "نقره سرمایه‌ای",
  description:
    "نقره سرمایه‌ای؛ نقطهٔ ورود ارزان‌تر به فلزات گران‌بها برای متنوع‌کردن پس‌انداز، با ثبت وزنی و شفاف.",
  path: "/silver",
});

const SILVER = PRODUCTS.silver;

/** Small key/value chip used in the hero highlight strip. */
function HeroStat({ value, label }: { value: React.ReactNode; label: string }) {
  return (
    <div className="rounded-md border border-border bg-surface px-4 py-3 text-center shadow-[var(--shadow-xs)]">
      <div className="text-body font-extrabold text-ink">{value}</div>
      <div className="mt-1 text-caption text-ink-muted">{label}</div>
    </div>
  );
}

/** Plain bordered detail card with a silver-toned icon tile, title and body. */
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
      <IconTile tone="silver">{icon}</IconTile>
      <h3 className="mt-4 text-body font-bold text-ink">{title}</h3>
      <p className="mt-1.5 text-caption leading-6 text-ink-muted">{children}</p>
    </div>
  );
}

const CUSTODY_POINTS = [
  {
    icon: <IconScale size={22} />,
    title: "ثبت وزنی، نه ریالی",
    desc: "نقرهٔ شما بر اساس وزن نگهداری می‌شود، نه مبلغ؛ پس‌انداز شما همان «گرم نقره» است و با شفافیت کامل ثبت می‌شود.",
  },
  {
    icon: <IconGem size={22} />,
    title: "دقت تا میلی‌گرم",
    desc: "وزن دارایی تا میلی‌گرم ثبت و نمایش داده می‌شود؛ کسری‌های کوچک هم دقیق و بدون گرد کردن به نفع یا ضرر شما باقی می‌مانند.",
  },
  {
    icon: <IconList size={22} />,
    title: "دفترکل تغییرناپذیر",
    desc: "هر خرید و فروش یک‌بار و برای همیشه در دفترکل ثبت می‌شود و موجودی وزنی شما از روی همین دفتر محاسبه می‌گردد.",
  },
];

const WHY_SILVER = [
  {
    icon: <IconCoins size={22} />,
    title: "نقطهٔ ورود ارزان‌تر",
    desc: "هر گرم نقره بسیار کم‌قیمت‌تر از طلاست؛ می‌توانید با مبالغ کوچک شروع کنید و کم‌کم به دارایی خود اضافه کنید.",
  },
  {
    icon: <IconChartLine size={22} />,
    title: "تنوع‌بخشی به سبد",
    desc: "نقره می‌تواند در کنار طلا، سبد فلزات گران‌بهای شما را متنوع‌تر کند و وزن دارایی‌تان را در یک فلز متمرکز نگه ندارد.",
  },
  {
    icon: <IconRefresh size={22} />,
    title: "فروش در هر زمان",
    desc: "هر زمان بخواهید می‌توانید بخشی یا همهٔ نقرهٔ خود را بفروشید و مبلغ آن به کیف پول ریالی شما اضافه شود.",
  },
];

/** Who silver suits — honest framing alongside the volatility note. */
const FIT_POINTS = [
  {
    title: "می‌خواهید با مبلغ کم شروع کنید",
    desc: "اگر بودجهٔ ابتدایی محدودی دارید، نقره راهی در دسترس برای آغاز پس‌انداز در فلزات گران‌بهاست.",
  },
  {
    title: "به دنبال تنوع در کنار طلا هستید",
    desc: "اگر بخشی از پس‌انداز شما در طلاست، نقره می‌تواند سبد دارایی‌تان را متنوع‌تر کند.",
  },
  {
    title: "با نوسان بیشتر کنار می‌آیید",
    desc: "اگر آمادگی پذیرش نوسان قیمت و اسپرد بیشتر را دارید و افق پس‌انداز میان‌مدت تا بلندمدت در نظر دارید.",
  },
];

export default function SilverPage() {
  return (
    <>
      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section aria-label="معرفی نقره سرمایه‌ای" className="relative overflow-hidden">
        <Container className="pb-16 pt-12 sm:pt-16 lg:pb-24 lg:pt-20">
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-10">
            {/* Copy */}
            <div>
              <SectionHeading
                as="h1"
                eyebrow="نقره سرمایه‌ای"
                title="نقره سرمایه‌ای، ورودی ارزان‌تر به فلزات گران‌بها"
                lead={SILVER.tagline}
              />

              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <Cta href={appEntry("marketing_silver_hero")} variant="gold" size="lg">
                  شروع پس‌انداز نقره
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
                        {formatToman(MIN_ORDER_TOMAN)}
                      </bdi>{" "}
                      تومان
                    </>
                  }
                  label="شروع از"
                />
                <HeroStat value="میلی‌گرم" label="دقت ثبت وزن" />
                <HeroStat value="وزنی و شفاف" label="ثبت دارایی" />
              </div>
            </div>

            {/* Visual */}
            <div className="relative">
              <div className="mx-auto w-full max-w-sm lg:mx-0 lg:ms-auto">
                <MetalCard metal="silver" className="p-6">
                  <div className="flex items-center gap-3">
                    <IconTile tone="silver">
                      <IconGem size={22} />
                    </IconTile>
                    <div>
                      <div className="text-body font-extrabold text-ink">{SILVER.name}</div>
                      <div className="text-caption text-ink-muted">پشتوانهٔ فلز گران‌بها</div>
                    </div>
                  </div>

                  <div className="mt-5 rounded-md bg-surface-sunken px-4 py-3">
                    <div className="text-caption text-ink-muted">نمونه موجودی وزنی شما</div>
                    <div className="mt-1 flex items-baseline gap-1.5">
                      <bdi className="nums text-numeric-xl font-extrabold text-ink" dir="ltr">
                        {toPersianDigits("18٫500")}
                      </bdi>
                      <span className="text-body font-semibold text-ink-muted">گرم</span>
                    </div>
                    <div className="mt-0.5 text-caption text-ink-faint">
                      معادل{" "}
                      <bdi className="nums" dir="ltr">
                        {toPersianDigits("18٬500")}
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
      <Section tone="sunken" ariaLabel="مزایای پس‌انداز نقره">
        <SectionHeading
          eyebrow="چرا نقره"
          title="نقره‌ای که گرم‌به‌گرم برای شما ثبت می‌شود"
          lead="با مبالغ کوچک‌تر از طلا شروع کنید، دارایی‌تان را به‌صورت وزنی دنبال کنید و هر زمان خواستید بفروشید."
        />
        <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_1.05fr] lg:items-start">
          <ProductLandingCard metal="silver" />
          <div className="grid gap-5 sm:grid-cols-3 lg:grid-cols-1">
            {WHY_SILVER.map((item) => (
              <DetailCard key={item.title} icon={item.icon} title={item.title}>
                {item.desc}
              </DetailCard>
            ))}
          </div>
        </div>
      </Section>

      {/* ── How silver is held ───────────────────────────────────────────── */}
      <Section ariaLabel="نگهداری نقره در صندوقچه">
        <SectionHeading
          eyebrow="نگهداری دارایی"
          title="نقره چطور در صندوقچه نگهداری می‌شود"
          lead="پس‌انداز شما به‌جای یک عدد ریالی، به‌صورت وزن نقره ثبت و در دفترکل تغییرناپذیر نگهداری می‌شود — درست مانند طلا."
        />

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {CUSTODY_POINTS.map((point) => (
            <DetailCard key={point.title} icon={point.icon} title={point.title}>
              {point.desc}
            </DetailCard>
          ))}
        </div>

        <MetalCard metal="silver" className="mt-6 p-6">
          <h3 className="text-body font-bold text-ink">از خرید تا ثبت در دارایی شما</h3>
          <ul className="mt-4 flex flex-col gap-2.5">
            <Bullet tone="silver">
              مبلغ یا وزن دلخواه را انتخاب می‌کنید و سفارش با قیمت لحظهٔ ثبت، در وب‌اپ نهایی می‌شود.
            </Bullet>
            <Bullet tone="silver">
              وزن خریداری‌شده تا میلی‌گرم محاسبه و به‌صورت «گرم نقره» در دارایی شما افزوده می‌شود.
            </Bullet>
            <Bullet tone="silver">
              همین تراکنش در دفترکل ثبت می‌شود؛ موجودی و تاریخچهٔ شما همیشه قابل پیگیری است.
            </Bullet>
          </ul>
        </MetalCard>
      </Section>

      {/* ── Who silver suits ─────────────────────────────────────────────── */}
      <Section tone="sunken" ariaLabel="نقره برای چه کسانی مناسب است">
        <SectionHeading
          eyebrow="مناسب چه کسانی است"
          title="نقره برای چه کسانی مناسب است"
          lead="نقره برای هر کسی بهترین انتخاب نیست. اگر این موارد با هدف و سطح ریسک‌پذیری شما هم‌خوانی دارد، می‌تواند گزینهٔ خوبی باشد."
        />

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {FIT_POINTS.map((point) => (
            <div
              key={point.title}
              className="flex h-full flex-col rounded-lg border border-border bg-surface p-5 shadow-[var(--shadow-xs)]"
            >
              <span aria-hidden className="silver-rule h-[3px] w-10 rounded-full" />
              <h3 className="mt-4 text-body font-bold text-ink">{point.title}</h3>
              <p className="mt-1.5 text-caption leading-6 text-ink-muted">{point.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 flex items-start gap-3 rounded-lg border border-border bg-warn-bg/60 p-5">
          <IconAlert size={20} className="mt-0.5 shrink-0 text-warn" />
          <div>
            <h3 className="text-body font-bold text-ink">نوسان و اسپرد بیشتر از طلا</h3>
            <p className="mt-1.5 text-caption leading-6 text-ink-muted">
              {SILVER.risk} این یعنی ارزش دارایی شما می‌تواند سریع‌تر بالا و پایین برود و فاصلهٔ
              قیمت خرید و فروش بیشتر است؛ پس‌انداز در نقره با نوسان همراه است و هیچ بازدهی
              تضمین‌شده‌ای ندارد.
            </p>
          </div>
        </div>
      </Section>

      {/* ── Risk + fees notes ────────────────────────────────────────────── */}
      <Section ariaLabel="ریسک و کارمزد نقره">
        <SectionHeading
          eyebrow="پیش از شروع بدانید"
          title="ریسک و کارمزد، شفاف و روشن"
          lead="مهم است که پیش از تصمیم، تصویر کامل را ببینید: نوسان قیمت نقره، فاصلهٔ خرید و فروش، و کارمزدی که همیشه پیش از پرداخت نمایش داده می‌شود."
        />

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <div className="flex h-full flex-col rounded-lg border border-border bg-surface p-6 shadow-[var(--shadow-xs)]">
            <div className="flex items-start gap-3">
              <IconTile tone="neutral">
                <IconAlert size={22} className="text-warn" />
              </IconTile>
              <div>
                <h3 className="text-body font-bold text-ink">نوسان قیمت نقره</h3>
                <p className="mt-1.5 text-caption leading-6 text-ink-muted">
                  نقره معمولاً نوسان و فاصلهٔ خرید/فروش (اسپرد) بیشتری از طلا دارد؛ مناسب کسانی است
                  که افق میان‌مدت تا بلندمدت دارند و با این نوسان کنار می‌آیند.
                </p>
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
              <IconTile tone="silver">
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
        heading="پس‌انداز در نقره را همین حالا شروع کنید"
        sub="با مبالغ کوچک و نقطهٔ ورودی ارزان‌تر شروع کنید، دارایی‌تان را گرم‌به‌گرم دنبال کنید و هر زمان خواستید بفروشید."
        primarySource="marketing_silver_final"
        primaryLabel="شروع پس‌انداز نقره"
        secondaryHref={MARKETING_ROUTES.faq}
        secondaryLabel="سوالات متداول"
      />
    </>
  );
}
