import { pageMetadata } from "@/lib/marketing/seo";
import { Section, SectionHeading } from "@/components/marketing/Section";
import { Cta } from "@/components/marketing/Cta";
import { MetalCard, IconTile, Bullet } from "@/components/marketing/MetalCard";
import {
  IconScale,
  IconChartLine,
  IconBook,
} from "@/components/marketing/icons";
import {
  IconDoc,
  IconList,
  IconRefresh,
  IconChevronLeft,
  IconArrowUp,
  IconArrowDown,
} from "@/components/ui/icons";
import { CtaBand } from "@/components/marketing/CtaBand";
import { appEntry, MARKETING_ROUTES } from "@/lib/marketing/routes";
import { DISCLAIMERS } from "@/lib/marketing/content";
import { formatToman, MOCK_PRICE_PAIR_TOMAN } from "@/lib/marketing/prices";

export const metadata = pageMetadata({
  title: "کارمزدها",
  description:
    "کارمزدهای صندوقچه شفاف است؛ پیش از تأیید هر سفارش، کارمزد و مبلغ نهایی را می‌بینید. توضیح اسپرد خرید و فروش.",
  path: "/fees",
});

/** Receipt mark — reuses the shared document icon (the "receipt" key in ICON_BY_KEY). */
function IconReceiptMark({ size = 20 }: { size?: number }) {
  return <IconDoc size={size} />;
}

/** A single line in the illustrative order-summary mock. */
function SummaryRow({
  label,
  amount,
  unit = "تومان",
  emphasized = false,
  muted = false,
}: {
  label: string;
  amount: number;
  unit?: string;
  emphasized?: boolean;
  muted?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5">
      <span
        className={
          emphasized
            ? "text-body font-bold text-ink"
            : muted
              ? "text-caption text-ink-faint"
              : "text-body text-ink-muted"
        }
      >
        {label}
      </span>
      <bdi
        className={
          emphasized
            ? "nums text-body font-extrabold text-ink"
            : "nums text-body font-semibold text-ink"
        }
        dir="ltr"
      >
        {formatToman(amount)}
        <span className="ms-1 text-caption font-normal text-ink-muted">{unit}</span>
      </bdi>
    </div>
  );
}

const TRANSPARENCY = [
  {
    icon: IconReceiptMark,
    title: "همه چیز پیش از تأیید",
    desc: "کارمزد و مبلغ نهایی سفارش، پیش از زدن دکمهٔ تأیید و پرداخت، به‌صورت کامل نمایش داده می‌شود.",
  },
  {
    icon: IconList,
    title: "بدون هزینهٔ پنهان",
    desc: "هیچ ردیف پنهانی پس از پرداخت اضافه نمی‌شود؛ چیزی که می‌بینید همان چیزی است که می‌پردازید.",
  },
  {
    icon: IconRefresh,
    title: "خرید و فروش، هر دو روشن",
    desc: "هنگام فروش هم مبلغی که به کیف پول شما اضافه می‌شود، پیش از تأیید نمایش داده می‌شود.",
  },
] as const;

/** Illustrative fee-model items. Numbers here are clearly labelled نمونه/تقریبی. */
const FEE_MODEL = [
  {
    metal: "gold" as const,
    icon: IconScale,
    title: "کارمزد سفارش",
    body:
      "درصدی کوچک از مبلغ هر سفارش که برای پردازش خرید یا فروش در نظر گرفته می‌شود. این درصد در وب‌اپ و در لحظهٔ ثبت سفارش به شما نشان داده می‌شود.",
    tag: "روی هر سفارش",
  },
  {
    metal: "gold" as const,
    icon: IconChartLine,
    title: "اسپرد خرید و فروش",
    body:
      "فاصلهٔ میان قیمت خرید و قیمت فروش هر گرم. این فاصله ذاتی بازار فلزات گران‌بهاست و در قیمت لحظه‌ای منعکس می‌شود.",
    tag: "در قیمت لحظه‌ای",
  },
  {
    metal: "silver" as const,
    icon: IconBook,
    title: "هزینهٔ خدمات احتمالی",
    body:
      "در صورت ارائهٔ خدمات اختیاری مانند تحویل فیزیکی، شرایط و هزینهٔ آن جداگانه و پیش از درخواست به‌صورت شفاف اعلام می‌شود.",
    tag: "فقط در صورت استفاده",
  },
] as const;

export default function FeesPage() {
  const goldPair = MOCK_PRICE_PAIR_TOMAN.gold;
  const spread = goldPair.buy - goldPair.sell;

  return (
    <>
      {/* (1) Hero */}
      <Section ariaLabel="کارمزدهای صندوقچه">
        <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_1fr]">
          <SectionHeading
            as="h1"
            eyebrow="کارمزدها"
            title="کارمزدها، روشن و بدون پیچیدگی"
            lead="پیش از تأیید هر سفارش، کارمزد و مبلغ نهایی را دقیق می‌بینید. هیچ هزینهٔ پنهانی نیست و هر عددی که در محاسبه نقش دارد، روشن نمایش داده می‌شود."
          />

          {/* Illustrative order-summary card — what you see at order time. */}
          <MetalCard metal="gold" className="lg:justify-self-end lg:max-w-sm">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-caption font-semibold text-ink">
                <IconReceiptMark size={18} />
                خلاصهٔ سفارش
              </span>
              <span className="rounded-full bg-surface-sunken px-2 py-0.5 text-[0.65rem] font-medium text-ink-faint">
                نمونه
              </span>
            </div>

            <div className="mt-3 divide-y divide-border">
              <SummaryRow label="مبلغ خرید طلا" amount={2_000_000} />
              <SummaryRow label="کارمزد سفارش" amount={18_000} muted />
              <SummaryRow label="مبلغ قابل پرداخت" amount={2_018_000} emphasized />
            </div>

            <p className="mt-3 text-[0.72rem] leading-5 text-ink-faint">
              اعداد این نمونه تقریبی‌اند؛ کارمزد و مبلغ نهایی واقعی هنگام ثبت سفارش در
              وب‌اپ تعیین می‌شود.
            </p>
          </MetalCard>
        </div>

        <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Cta
            href={appEntry("marketing_fees_hero")}
            variant="gold"
            size="lg"
            leftIcon={<IconChevronLeft size={18} />}
          >
            مشاهدهٔ کارمزد در وب‌اپ
          </Cta>
          <Cta href={MARKETING_ROUTES.howItWorks} variant="outline" size="lg">
            چطور کار می‌کند
          </Cta>
        </div>
      </Section>

      {/* (2) How you see the fee */}
      <Section tone="sunken" ariaLabel="چطور کارمزد را می‌بینید">
        <SectionHeading
          eyebrow="شفافیت"
          title="چطور کارمزد را می‌بینید"
          lead="کارمزد چیزی نیست که بعداً کشف کنید؛ بخشی از همان صفحه‌ای است که سفارش را روی آن تأیید می‌کنید."
        />

        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {TRANSPARENCY.map((item) => {
            const Icon = item.icon;
            return (
              <li
                key={item.title}
                className="rounded-lg border border-border bg-surface p-5 shadow-[var(--shadow-xs)]"
              >
                <IconTile tone="gold">
                  <Icon size={20} />
                </IconTile>
                <h3 className="mt-4 text-body font-bold text-ink">{item.title}</h3>
                <p className="mt-1.5 text-caption leading-6 text-ink-muted">
                  {item.desc}
                </p>
              </li>
            );
          })}
        </ul>

        <p
          className="mt-8 rounded-lg border border-border bg-surface p-4 text-caption leading-6 text-ink-muted"
          role="note"
        >
          {DISCLAIMERS.price}
        </p>
      </Section>

      {/* (3) Illustrative fee model */}
      <Section ariaLabel="ساختار کارمزد به‌صورت نمونه">
        <SectionHeading
          eyebrow="ساختار کارمزد"
          title="کارمزد از چه چیزهایی تشکیل می‌شود"
          lead="ساختار کلی را اینجا می‌بینید. درصدها و مبالغ دقیق، در وب‌اپ و در لحظهٔ ثبت سفارش نمایش داده می‌شوند."
        />

        <div className="mt-10 grid gap-5 lg:grid-cols-3">
          {FEE_MODEL.map((item) => {
            const Icon = item.icon;
            return (
              <MetalCard
                key={item.title}
                metal={item.metal}
                as="article"
                interactive
                className="flex flex-col"
              >
                <div className="flex items-center justify-between gap-3">
                  <IconTile tone={item.metal}>
                    <Icon size={20} />
                  </IconTile>
                  <span className="rounded-full bg-surface-sunken px-2.5 py-1 text-[0.7rem] font-medium text-ink-muted">
                    {item.tag}
                  </span>
                </div>
                <h3 className="mt-4 text-body font-bold text-ink">{item.title}</h3>
                <p className="mt-1.5 text-caption leading-6 text-ink-muted">
                  {item.body}
                </p>
              </MetalCard>
            );
          })}
        </div>

        <p
          className="mt-8 rounded-lg border border-border bg-warn-bg/60 p-4 text-caption leading-6 text-ink-muted"
          role="note"
        >
          <span className="font-semibold text-warn">نمونه و تقریبی:</span>{" "}
          {DISCLAIMERS.price}
        </p>
      </Section>

      {/* (4) Buy/sell spread explainer */}
      <Section tone="sunken" ariaLabel="اسپرد خرید و فروش">
        <div className="grid items-start gap-10 lg:grid-cols-[1fr_1fr]">
          <div>
            <SectionHeading
              eyebrow="اسپرد"
              title="چرا قیمت خرید بالاتر از فروش است"
              lead="در بازار فلزات گران‌بها، قیمت خرید همیشه کمی بالاتر از قیمت فروش است. به این فاصله «اسپرد» می‌گویند و بخشی طبیعی از معامله است، نه هزینه‌ای پنهان."
            />
            <ul className="mt-6 space-y-3">
              <Bullet>
                اسپرد در قیمت لحظه‌ای منعکس می‌شود؛ همان لحظه که سفارش می‌دهید آن را می‌بینید.
              </Bullet>
              <Bullet>
                نقره معمولاً اسپرد بیشتری از طلا دارد، چون نوسان آن بالاتر است.
              </Bullet>
              <Bullet>
                اگر بلافاصله پس از خرید بفروشید، اختلاف خرید و فروش روی نتیجهٔ شما اثر می‌گذارد.
              </Bullet>
            </ul>
          </div>

          {/* Visual: buy above, sell below, with the gap labelled. */}
          <div className="rounded-lg border border-border bg-surface p-5 shadow-[var(--shadow-sm)]">
            <div className="flex items-center justify-between">
              <span className="text-caption font-semibold text-ink">
                هر گرم طلای ۱۸ عیار
              </span>
              <span className="rounded-full bg-surface-sunken px-2 py-0.5 text-[0.65rem] font-medium text-ink-faint">
                نمونه
              </span>
            </div>

            <dl className="mt-4 space-y-3">
              <div className="flex items-center justify-between rounded-md bg-surface-sunken px-4 py-3">
                <dt className="flex items-center gap-2 text-body text-ink-muted">
                  <IconArrowUp size={16} className="text-ink-faint" />
                  قیمت خرید
                </dt>
                <dd className="nums text-body font-extrabold text-ink" dir="ltr">
                  {formatToman(goldPair.buy)}
                  <span className="ms-1 text-caption font-normal text-ink-muted">تومان</span>
                </dd>
              </div>

              <div className="flex items-center justify-between rounded-md bg-surface-sunken px-4 py-3">
                <dt className="flex items-center gap-2 text-body text-ink-muted">
                  <IconArrowDown size={16} className="text-ink-faint" />
                  قیمت فروش
                </dt>
                <dd className="nums text-body font-extrabold text-ink" dir="ltr">
                  {formatToman(goldPair.sell)}
                  <span className="ms-1 text-caption font-normal text-ink-muted">تومان</span>
                </dd>
              </div>
            </dl>

            <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
              <span className="flex items-center gap-2 text-caption font-semibold text-ink">
                <span aria-hidden className="h-4 w-1 rounded-full asset-rule" />
                فاصلهٔ خرید و فروش (اسپرد)
              </span>
              <bdi className="nums text-body font-extrabold text-ink" dir="ltr">
                {formatToman(spread)}
                <span className="ms-1 text-caption font-normal text-ink-muted">تومان</span>
              </bdi>
            </div>

            <p className="mt-3 text-[0.72rem] leading-5 text-ink-faint">
              اعداد نمونه است؛ قیمت و فاصلهٔ واقعی در وب‌اپ و در لحظهٔ ثبت سفارش مشخص
              می‌شود.
            </p>
          </div>
        </div>
      </Section>

      {/* (5) Closing CTA */}
      <CtaBand
        ariaLabel="مشاهدهٔ کارمزد پیش از خرید"
        heading="کارمزد را پیش از خرید ببینید"
        sub="وارد صندوقچه شوید، مبلغ یا وزن دلخواه را انتخاب کنید و پیش از تأیید، کارمزد و مبلغ نهایی را به‌صورت شفاف ببینید."
        primarySource="marketing_fees_final"
        primaryLabel="شروع و مشاهدهٔ کارمزد"
        secondaryHref={MARKETING_ROUTES.faq}
        secondaryLabel="سوالات متداول"
      />
    </>
  );
}
