import { Section, SectionHeading } from "@/components/marketing/Section";
import { Cta } from "@/components/marketing/Cta";
import { CtaBand } from "@/components/marketing/CtaBand";
import { MetalCard, IconTile, Bullet } from "@/components/marketing/MetalCard";
import { ICON_BY_KEY } from "@/components/marketing/icons";
import {
  IconBadge,
  IconShield,
  IconDoc,
  IconChevronLeft,
} from "@/components/ui/icons";
import { pageMetadata } from "@/lib/marketing/seo";
import { appEntry, MARKETING_ROUTES } from "@/lib/marketing/routes";
import { DISCLAIMERS } from "@/lib/marketing/content";
import { toPersianDigits } from "@/lib/format";

export const metadata = pageMetadata({
  title: "مجوزها و نمادهای اعتماد",
  description:
    "جایگاه نمایش مجوزها و نمادهای اعتماد صندوقچه. مجوزهای واقعی پس از دریافت در همین‌جا نمایش داده می‌شوند.",
  path: "/licenses",
});

/** Honest placeholder slots for license/trust badges (no real licenses claimed). */
const LICENSE_SLOTS = [
  {
    n: 1,
    title: "جایگاه نمایش مجوز ۱",
    desc: "نماد یا مجوز رسمی پس از دریافت در این جایگاه نمایش داده می‌شود.",
  },
  {
    n: 2,
    title: "جایگاه نمایش مجوز ۲",
    desc: "اطلاعات و شمارهٔ مرجع پس از صدور در این جایگاه قرار می‌گیرد.",
  },
  {
    n: 3,
    title: "جایگاه نمایش مجوز ۳",
    desc: "نماد اعتماد و لینک استعلام پس از تأیید در این جایگاه افزوده می‌شود.",
  },
  {
    n: 4,
    title: "جایگاه نمایش مجوز ۴",
    desc: "گواهی یا تأییدیهٔ تکمیلی در صورت دریافت در این جایگاه نمایش داده می‌شود.",
  },
] as const;

/** The trust principles we already practice today (each links to a real page). */
const TRUST_PRINCIPLES = [
  {
    icon: "shield" as const,
    title: "شفافیت پیش از همه",
    desc: "آنچه می‌گوییم با آنچه می‌بینید یکی است؛ از قیمت تا کارمزد، چیزی پشت پرده نمی‌ماند.",
    href: MARKETING_ROUTES.security,
    linkLabel: "امنیت و شفافیت",
  },
  {
    icon: "ledger" as const,
    title: "دفترکل قابل پیگیری",
    desc: "هر تراکنش در دفتری تغییرناپذیر ثبت می‌شود و موجودی شما از روی همین دفتر محاسبه می‌شود.",
    href: MARKETING_ROUTES.security,
    linkLabel: "نحوهٔ نگهداری دارایی",
  },
  {
    icon: "receipt" as const,
    title: "کارمزد روشن",
    desc: "کارمزد و مبلغ نهایی هر سفارش پیش از تأیید نمایش داده می‌شود؛ هیچ هزینهٔ پنهانی در کار نیست.",
    href: MARKETING_ROUTES.fees,
    linkLabel: "جزئیات کارمزدها",
  },
] as const;

export default function LicensesPage() {
  return (
    <>
      {/* (1) Hero */}
      <Section ariaLabel="مجوزها و نمادهای اعتماد">
        <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <SectionHeading
            as="h1"
            eyebrow="قوانین و اعتماد"
            title="مجوزها و نمادهای اعتماد"
            lead="اعتماد را با صداقت می‌سازیم. این صفحه جایگاه رسمی نمایش مجوزها و نمادهای صندوقچه است؛ تا زمان دریافت مجوزهای واقعی، جایگاه‌ها به‌صورت آشکار «نمونه» باقی می‌مانند و چیزی را که نداریم ادعا نمی‌کنیم."
          />

          {/* Honest status panel */}
          <div className="rounded-lg border border-dashed border-border-strong bg-surface-sunken p-5 shadow-[var(--shadow-xs)]">
            <div className="flex items-center gap-3">
              <IconTile tone="neutral">
                <IconBadge size={20} />
              </IconTile>
              <div>
                <p className="text-body font-bold text-ink">وضعیت فعلی</p>
                <p className="text-caption text-ink-muted">جایگاه‌های نمایش، آمادهٔ انتشار</p>
              </div>
            </div>
            <dl className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-md border border-border bg-border">
              <div className="bg-surface px-4 py-3.5">
                <dt className="text-caption text-ink-faint">جایگاه‌های آماده</dt>
                <dd className="mt-1 text-h2 font-extrabold text-ink">
                  <bdi className="nums" dir="ltr">
                    {toPersianDigits(LICENSE_SLOTS.length)}
                  </bdi>
                </dd>
              </div>
              <div className="bg-surface px-4 py-3.5">
                <dt className="text-caption text-ink-faint">مجوز منتشرشده</dt>
                <dd className="mt-1 text-h2 font-extrabold text-ink">
                  <bdi className="nums" dir="ltr">
                    {toPersianDigits(0)}
                  </bdi>
                </dd>
              </div>
            </dl>
            <p className="mt-4 text-caption leading-6 text-ink-muted">
              همهٔ موارد زیر «نمونه» هستند و هنوز هیچ مجوز رسمی‌ای منتشر نشده است.
            </p>
          </div>
        </div>

        <div className="mt-9 flex flex-col gap-3 sm:flex-row">
          <Cta href={appEntry("marketing_licenses_hero")} variant="gold" size="lg">
            ورود به صندوقچه
          </Cta>
          <Cta
            href={MARKETING_ROUTES.security}
            variant="outline"
            size="lg"
            leftIcon={<IconChevronLeft size={18} />}
          >
            امنیت و شفافیت
          </Cta>
        </div>
      </Section>

      {/* (2) Placeholder license/badge grid */}
      <Section
        tone="sunken"
        ariaLabel="جایگاه نمایش مجوزها"
      >
        <SectionHeading
          eyebrow="جایگاه نمایش"
          title="مجوزها و نمادها — جایگاه نمونه"
          lead="هر کارت زیر یک جایگاه رزرو‌شده برای نمایش مجوز یا نماد اعتماد است. حاشیهٔ خط‌چین یعنی این جایگاه هنوز خالی و در انتظار محتوای واقعی است."
        />

        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {LICENSE_SLOTS.map((slot) => (
            <li
              key={slot.n}
              className="flex h-full flex-col items-start gap-4 rounded-lg border border-dashed border-border-strong bg-surface p-5 shadow-[var(--shadow-xs)]"
            >
              <span className="grid size-12 place-items-center rounded-md bg-surface-sunken text-ink-faint ring-1 ring-border">
                <IconBadge size={24} />
              </span>
              <div>
                <h3 className="text-body font-bold text-ink">{slot.title}</h3>
                <p className="mt-1.5 text-caption leading-6 text-ink-muted">{slot.desc}</p>
              </div>
              <span className="mt-auto inline-flex items-center gap-1.5 rounded-full bg-surface-sunken px-2.5 py-1 text-caption font-semibold text-ink-faint ring-1 ring-border">
                <span aria-hidden className="size-1.5 rounded-full bg-ink-faint" />
                نمونه
              </span>
            </li>
          ))}
        </ul>

        {/* Prominent honesty note */}
        <div className="mt-8 flex flex-col gap-3 rounded-lg border border-info/30 bg-info-bg/60 p-5 sm:flex-row sm:items-start sm:gap-4">
          <span className="grid size-10 shrink-0 place-items-center rounded-md bg-surface text-info ring-1 ring-border">
            <IconDoc size={20} />
          </span>
          <div>
            <h3 className="text-body font-bold text-ink">یادداشت مهم</h3>
            <p className="mt-1.5 text-body leading-7 text-ink-muted">{DISCLAIMERS.licenses}</p>
            <p className="mt-2 text-caption leading-6 text-ink-muted">
              متن حقوقی نهایی پیش از انتشار باید بازبینی شود. تا آن زمان، به هیچ نماد یا
              مجوز رسمی‌ای استناد نکنید.
            </p>
          </div>
        </div>
      </Section>

      {/* (3) Trust principles we practice today */}
      <Section ariaLabel="اصول اعتماد ما">
        <SectionHeading
          eyebrow="اصول اعتماد ما"
          title="اعتماد فقط مهر و نشان نیست"
          lead="حتی پیش از انتشار مجوزها، صندوقچه بر پایهٔ اصولی روشن کار می‌کند که همین امروز می‌توانید آن‌ها را ببینید و بررسی کنید."
        />

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {TRUST_PRINCIPLES.map((p, i) => {
            const Icon = ICON_BY_KEY[p.icon];
            return (
              <MetalCard
                key={p.title}
                metal={i === 2 ? "silver" : "gold"}
                as="article"
                interactive
                className="flex h-full flex-col"
              >
                <IconTile tone={i === 2 ? "silver" : "gold"}>
                  <Icon size={20} />
                </IconTile>
                <h3 className="mt-4 text-body font-bold text-ink">{p.title}</h3>
                <p className="mt-1.5 text-caption leading-6 text-ink-muted">{p.desc}</p>
                <a
                  href={p.href}
                  className="mt-4 inline-flex items-center gap-1 text-caption font-semibold text-gold-600 hover:text-gold-700"
                  aria-label={p.linkLabel}
                >
                  {p.linkLabel}
                  <IconChevronLeft size={16} aria-hidden />
                </a>
              </MetalCard>
            );
          })}
        </div>

        {/* What "verified" will mean here */}
        <div className="mt-10 grid gap-8 rounded-lg border border-border bg-surface p-6 shadow-[var(--shadow-xs)] lg:grid-cols-[1fr_1.2fr] lg:items-center lg:p-8">
          <div>
            <div className="flex items-center gap-3">
              <IconTile tone="neutral">
                <IconShield size={20} />
              </IconTile>
              <h3 className="text-h2 font-extrabold leading-tight text-ink">
                وقتی مجوزی منتشر شود، این‌ها را خواهید دید
              </h3>
            </div>
            <p className="mt-3 text-body leading-7 text-ink-muted">
              پس از دریافت هر مجوز یا نماد، آن را با اطلاعات کامل و قابل استعلام جایگزین
              جایگاه‌های نمونه می‌کنیم تا خودتان بتوانید راستی‌آزمایی کنید.
            </p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            <Bullet>نام مرجع صادرکننده و عنوان دقیق مجوز</Bullet>
            <Bullet>شمارهٔ مرجع و تاریخ اعتبار</Bullet>
            <Bullet tone="silver">لینک استعلام مستقیم از مرجع رسمی</Bullet>
            <Bullet tone="silver">حوزهٔ پوشش و محدودیت‌های هر مجوز</Bullet>
          </ul>
        </div>
      </Section>

      {/* (4) Closing CTA */}
      <CtaBand
        heading="شفافیت را همین امروز تجربه کنید"
        sub="لازم نیست منتظر مهر و نشان بمانید تا ببینید چطور کار می‌کنیم؛ کارمزد روشن و دفترکل قابل پیگیری از همان نخستین سفارش با شماست."
        primarySource="marketing_licenses_final"
        primaryLabel="شروع سرمایه‌گذاری"
        secondaryHref={MARKETING_ROUTES.faq}
        secondaryLabel="سوالات متداول"
        ariaLabel="ادامه با صندوقچه"
      />
    </>
  );
}
