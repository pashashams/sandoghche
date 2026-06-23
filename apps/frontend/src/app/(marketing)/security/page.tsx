import { pageMetadata } from "@/lib/marketing/seo";
import { Section, SectionHeading } from "@/components/marketing/Section";
import { Cta } from "@/components/marketing/Cta";
import { MetalCard, IconTile, Bullet } from "@/components/marketing/MetalCard";
import { ICON_BY_KEY, IconLock } from "@/components/marketing/icons";
import {
  IconBadge,
  IconChevronLeft,
  IconList,
  IconUser,
} from "@/components/ui/icons";
import { CtaBand } from "@/components/marketing/CtaBand";
import { SECURITY_POINTS, DISCLAIMERS } from "@/lib/marketing/content";
import { appEntry, MARKETING_ROUTES } from "@/lib/marketing/routes";
import { toPersianDigits } from "@/lib/format";

export const metadata = pageMetadata({
  title: "امنیت و نگهداری",
  description:
    "امنیت در صندوقچه: ورود امن با کد یک‌بارمصرف، دفترکل تغییرناپذیر، کنترل دسترسی و حفاظت از داده و حریم خصوصی.",
  path: "/security",
});

/** How a balance is derived from an append-only ledger — a 3-step trail. */
const LEDGER_STEPS = [
  {
    n: 1,
    title: "ثبت تغییرناپذیر تراکنش",
    desc: "هر خرید، فروش یا تحویل یک‌بار و برای همیشه در دفترکل ثبت می‌شود؛ رکوردهای گذشته پاک یا بازنویسی نمی‌شوند.",
  },
  {
    n: 2,
    title: "محاسبهٔ موجودی از روی دفتر",
    desc: "موجودی وزنی شما عددی جداگانه نیست؛ همیشه از جمع تراکنش‌های ثبت‌شده محاسبه می‌شود و با آن‌ها سازگار می‌ماند.",
  },
  {
    n: 3,
    title: "پیگیری کامل و قابل بازبینی",
    desc: "تاریخچهٔ کامل تراکنش‌ها در وب‌اپ در دسترس شماست تا هر تغییری در دارایی را گام‌به‌گام دنبال کنید.",
  },
] as const;

/** What data we use and why — purpose-bound, plain-language rows. */
const PRIVACY_ROWS = [
  {
    icon: IconUser,
    title: "هویت و احراز هویت",
    desc: "شمارهٔ موبایل و اطلاعات احراز هویت تنها برای تأیید هویت شما و جلوگیری از دسترسی غیرمجاز استفاده می‌شود.",
  },
  {
    icon: IconList,
    title: "تراکنش‌ها و دارایی",
    desc: "سوابق خرید، فروش و موجودی برای نمایش دقیق دارایی و نگهداری دفترکل شما به‌کار می‌رود.",
  },
  {
    icon: IconLock,
    title: "نگهداری کنترل‌شده",
    desc: "دسترسی به داده‌ها تفکیک و کنترل می‌شود و داده‌ها تنها برای ارائهٔ سرویس مورد استفاده قرار می‌گیرند.",
  },
] as const;

export default function SecurityPage() {
  return (
    <>
      {/* ───────────────────────── Hero ───────────────────────── */}
      <Section ariaLabel="امنیت، نگهداری و حریم خصوصی">
        <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <SectionHeading
            as="h1"
            eyebrow="امنیت و شفافیت"
            title="امنیت، نگهداری و حریم خصوصی"
            lead="در صندوقچه، حفاظت از دارایی و اطلاعات شما بخشی از طراحی است، نه یک وعده. ورود امن، دفترکل تغییرناپذیر و کنترل دسترسی، پایهٔ اعتماد را می‌سازند."
          />

          <div className="flex flex-col gap-3 sm:flex-row lg:flex-col lg:items-stretch">
            <Cta href={appEntry("marketing_security_hero")} variant="gold" size="lg">
              ورود به صندوقچه
            </Cta>
            <Cta
              href={MARKETING_ROUTES.faq}
              variant="outline"
              size="lg"
              leftIcon={<IconChevronLeft size={18} />}
            >
              سوالات متداول
            </Cta>
          </div>
        </div>
      </Section>

      {/* ──────────────── Security points (4-up grid) ──────────────── */}
      <Section tone="sunken" ariaLabel="ستون‌های امنیت">
        <SectionHeading
          eyebrow="چهار ستون امنیت"
          title="محافظتی که از طراحی شروع می‌شود"
          lead="هر بخش از حساب شما با چند لایهٔ مستقل محافظت می‌شود تا دارایی و اطلاعاتتان امن بماند."
        />

        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SECURITY_POINTS.map((point) => {
            const Icon = ICON_BY_KEY[point.icon];
            return (
              <li key={point.title}>
                <MetalCard className="h-full">
                  <IconTile tone="neutral">
                    <Icon size={20} />
                  </IconTile>
                  <h3 className="mt-3.5 text-body font-bold text-ink">{point.title}</h3>
                  <p className="mt-1.5 text-caption leading-6 text-ink-muted">{point.desc}</p>
                </MetalCard>
              </li>
            );
          })}
        </ul>
      </Section>

      {/* ──────────────── Immutable ledger explainer ──────────────── */}
      <Section ariaLabel="دفترکل تغییرناپذیر">
        <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
          <SectionHeading
            eyebrow="دفترکل تغییرناپذیر"
            title="موجودی شما، از روی دفتری که تغییر نمی‌کند"
            lead="به‌جای نگهداری یک عدد قابل‌ویرایش، موجودی شما همیشه از روی دفتری فقط‌افزودنی محاسبه می‌شود؛ یعنی تاریخچه دست‌نخورده می‌ماند و هر تغییر قابل پیگیری است."
          />

          <ol className="grid gap-4">
            {LEDGER_STEPS.map((step) => (
              <li key={step.n}>
                <div className="flex gap-4 rounded-lg border border-border bg-surface p-5 shadow-[var(--shadow-xs)]">
                  <span
                    aria-hidden
                    className="grid size-9 shrink-0 place-items-center rounded-md bg-gold-50 text-body font-bold text-gold-700 ring-1 ring-gold-200/60"
                  >
                    <bdi className="nums" dir="ltr">
                      {toPersianDigits(step.n)}
                    </bdi>
                  </span>
                  <div>
                    <h3 className="text-body font-bold text-ink">{step.title}</h3>
                    <p className="mt-1 text-caption leading-6 text-ink-muted">{step.desc}</p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <p className="mt-8 text-caption leading-6 text-ink-faint">{DISCLAIMERS.price}</p>
      </Section>

      {/* ──────────────── Data privacy (id="privacy") ──────────────── */}
      <Section id="privacy" tone="sunken" ariaLabel="حریم خصوصی داده">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <SectionHeading
            eyebrow="حریم خصوصی داده"
            title="چه داده‌ای استفاده می‌شود و چرا"
            lead="ما تنها داده‌هایی را می‌گیریم که برای ارائهٔ سرویس و احراز هویت لازم است. هر دسته از داده‌ها هدف روشنی دارد."
          />

          <ul className="grid gap-4">
            {PRIVACY_ROWS.map((row) => {
              const Icon = row.icon;
              return (
                <li
                  key={row.title}
                  className="flex gap-4 rounded-lg border border-border bg-surface p-5 shadow-[var(--shadow-xs)]"
                >
                  <IconTile tone="neutral">
                    <Icon size={20} />
                  </IconTile>
                  <div>
                    <h3 className="text-body font-bold text-ink">{row.title}</h3>
                    <p className="mt-1 text-caption leading-6 text-ink-muted">{row.desc}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        {/* What we commit to */}
        <div className="mt-8 rounded-lg border border-border bg-surface p-5 shadow-[var(--shadow-xs)] sm:p-6">
          <h3 className="text-body font-bold text-ink">تعهد ما به حریم خصوصی</h3>
          <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
            <Bullet>استفادهٔ داده‌ها محدود به ارائهٔ سرویس و احراز هویت است.</Bullet>
            <Bullet>دسترسی‌ها تفکیک و کنترل می‌شوند، نه باز برای همه.</Bullet>
            <Bullet>دفترکل دارایی شما تغییرناپذیر نگهداری می‌شود.</Bullet>
            <Bullet>تاریخچهٔ تراکنش‌ها برای شما قابل بازبینی است.</Bullet>
          </ul>
        </div>
      </Section>

      {/* ──────────────── Licenses placeholder ──────────────── */}
      <Section ariaLabel="مجوزها و نمادهای اعتماد">
        <SectionHeading
          eyebrow="مجوزها و نمادها"
          title="جایگاه مجوزها و نمادهای اعتماد"
          lead="شفافیت یعنی هیچ ادعای بی‌پشتوانه‌ای نمی‌کنیم. این بخش محل نمایش مجوزهای رسمی است و تا دریافت آن‌ها به‌صورت جای‌گیرنده باقی می‌ماند."
        />

        <div className="mt-8 flex flex-col items-start gap-4 rounded-lg border border-dashed border-border-strong bg-surface px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-start gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-md bg-surface-sunken text-ink-faint ring-1 ring-border">
              <IconBadge size={22} />
            </span>
            <p className="max-w-2xl text-caption leading-6 text-ink-muted">
              {DISCLAIMERS.licenses}
            </p>
          </div>
          <div className="shrink-0">
            <Cta href={MARKETING_ROUTES.licenses} variant="outline" size="md">
              مجوزها و نمادها
            </Cta>
          </div>
        </div>
      </Section>

      {/* ──────────────── Closing CTA ──────────────── */}
      <CtaBand
        ariaLabel="ورود امن به صندوقچه"
        heading="با ورود امن، صندوقچه را شروع کنید"
        sub="ورود تنها با کد یک‌بارمصرف انجام می‌شود؛ بدون رمز ثابتی که قابل لو رفتن باشد."
        primarySource="marketing_security_final"
        primaryLabel="ورود به صندوقچه"
        secondaryHref={MARKETING_ROUTES.contact}
        secondaryLabel="تماس با ما"
        note="دفترکل تغییرناپذیر و کنترل دسترسی، همیشه فعال."
      />
    </>
  );
}
