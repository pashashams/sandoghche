import { pageMetadata } from "@/lib/marketing/seo";
import { Section, SectionHeading } from "@/components/marketing/Section";
import { Cta } from "@/components/marketing/Cta";
import { MetalCard, IconTile, Bullet } from "@/components/marketing/MetalCard";
import { CtaBand } from "@/components/marketing/CtaBand";
import { IconPhone, IconBook } from "@/components/marketing/icons";
import {
  IconHeadset,
  IconDoc,
  IconList,
  IconClock,
  IconChevronLeft,
  IconUser,
  IconShield,
  IconAlert,
} from "@/components/ui/icons";
import { DISCLAIMERS } from "@/lib/marketing/content";
import { appEntry, MARKETING_ROUTES } from "@/lib/marketing/routes";
import { toPersianDigits } from "@/lib/format";

export const metadata = pageMetadata({
  title: "پشتیبانی و تماس",
  description:
    "با پشتیبانی صندوقچه در تماس باشید. راه‌های ارتباطی، ساعات پاسخ‌گویی و راهنمای سوالات متداول.",
  path: "/contact",
});

/** Contact channels — every concrete value is a clearly marked placeholder. */
const CHANNELS = [
  {
    icon: IconHeadset,
    metal: "gold" as const,
    title: "پشتیبانی درون‌برنامه",
    desc: "سریع‌ترین راه برای پیگیری حساب، سفارش‌ها و دارایی، پشتیبانی داخل وب‌اپ پس از ورود است.",
    rows: [
      { label: "محل دسترسی", value: "بخش پشتیبانی در وب‌اپ" },
      { label: "وضعیت", value: "پس از ورود فعال است" },
    ],
    badge: null as string | null,
  },
  {
    icon: IconDoc,
    metal: "silver" as const,
    title: "ایمیل پشتیبانی",
    desc: "برای پرسش‌های عمومی و غیرحساب، می‌توانید از طریق ایمیل با ما در ارتباط باشید.",
    rows: [
      { label: "نشانی ایمیل", value: "support@…" },
      { label: "زمان پاسخ", value: "تا یک روز کاری" },
    ],
    badge: "نمونه",
  },
  {
    icon: IconPhone,
    metal: "silver" as const,
    title: "تماس تلفنی",
    desc: "خط تلفن پشتیبانی به‌زودی اعلام می‌شود؛ شمارهٔ رسمی پس از فعال‌سازی در همین صفحه قرار می‌گیرد.",
    rows: [
      { label: "شمارهٔ تماس", value: "به‌زودی" },
      { label: "ساعات پاسخ‌گویی", value: "روزهای کاری" },
    ],
    badge: "به‌زودی",
  },
] as const;

/** Response-window expectations — illustrative, not a guarantee. */
const HOURS = [
  {
    icon: IconClock,
    title: "ساعات پاسخ‌گویی",
    value: "شنبه تا چهارشنبه",
    range: { from: "۹", to: "۱۸" } as { from: string; to: string } | null,
  },
  {
    icon: IconList,
    title: "روزهای پایان هفته",
    value: "پنجشنبه",
    range: { from: "۹", to: "۱۳" } as { from: string; to: string } | null,
  },
  {
    icon: IconHeadset,
    title: "زمان میانگین پاسخ",
    value: "تا یک روز کاری",
    range: null,
  },
] as const;

/** When to use in-app support instead of the channels above. */
const IN_APP_REASONS = [
  {
    icon: IconUser,
    title: "حساب و احراز هویت",
    desc: "پیگیری ورود، احراز هویت و دسترسی به حساب در محیط امن وب‌اپ انجام می‌شود.",
  },
  {
    icon: IconList,
    title: "سفارش‌ها و تراکنش‌ها",
    desc: "وضعیت خرید، فروش و تاریخچهٔ دارایی شما در وب‌اپ قابل بازبینی و پیگیری است.",
  },
  {
    icon: IconShield,
    title: "موجودی و دارایی وزنی",
    desc: "هر پرسش دربارهٔ موجودی وزنی و ارزش دارایی، با دسترسی امن به حساب شما پاسخ داده می‌شود.",
  },
] as const;

export default function ContactPage() {
  return (
    <>
      {/* ───────────────────────── Hero ───────────────────────── */}
      <Section ariaLabel="پشتیبانی و راه‌های تماس">
        <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <SectionHeading
            as="h1"
            eyebrow="پشتیبانی و تماس"
            title="با ما در تماس باشید"
            lead="هر زمان پرسشی داشتید، کنار شما هستیم. راه‌های ارتباطی و ساعات پاسخ‌گویی را اینجا می‌بینید؛ برای موضوع‌های مربوط به حساب، پشتیبانی درون‌برنامه سریع‌ترین مسیر است."
          />

          <div className="flex flex-col gap-3 sm:flex-row lg:flex-col lg:items-stretch">
            <Cta href={appEntry("marketing_contact_hero")} variant="gold" size="lg">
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

      {/* ──────────────── Contact channels (3-up grid) ──────────────── */}
      <Section tone="sunken" ariaLabel="راه‌های ارتباطی">
        <SectionHeading
          eyebrow="راه‌های ارتباطی"
          title="از چه راهی به ما برسید"
          lead="جزئیات زیر نمونه و در حال تکمیل است؛ مقادیر نهایی پس از فعال‌سازی هر کانال در همین صفحه به‌روزرسانی می‌شوند."
        />

        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CHANNELS.map((channel) => {
            const Icon = channel.icon;
            return (
              <li key={channel.title}>
                <MetalCard metal={channel.metal} className="h-full">
                  <div className="flex items-start justify-between gap-3">
                    <IconTile tone={channel.metal === "gold" ? "gold" : "neutral"}>
                      <Icon size={20} />
                    </IconTile>
                    {channel.badge && (
                      <span className="rounded-full bg-info-bg px-2.5 py-1 text-caption font-semibold text-info">
                        {channel.badge}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-3.5 text-body font-bold text-ink">{channel.title}</h3>
                  <p className="mt-1.5 text-caption leading-6 text-ink-muted">{channel.desc}</p>

                  <dl className="mt-4 grid gap-2 border-t border-border pt-4">
                    {channel.rows.map((row) => (
                      <div
                        key={row.label}
                        className="flex items-center justify-between gap-3 text-caption"
                      >
                        <dt className="text-ink-faint">{row.label}</dt>
                        <dd className="font-semibold text-ink">
                          <bdi dir="auto">{row.value}</bdi>
                        </dd>
                      </div>
                    ))}
                  </dl>
                </MetalCard>
              </li>
            );
          })}
        </ul>

        <p className="mt-6 flex items-start gap-2 text-caption leading-6 text-ink-faint">
          <IconAlert size={16} className="mt-[2px] shrink-0 text-ink-faint" />
          <span>
            هیچ شمارهٔ تماس یا نشانی واقعی هنوز اعلام نشده است؛ موارد بالا با برچسب «نمونه» و
            «به‌زودی» مشخص شده‌اند.
          </span>
        </p>
      </Section>

      {/* ──────────────── Response hours ──────────────── */}
      <Section ariaLabel="ساعات پاسخ‌گویی">
        <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
          <SectionHeading
            eyebrow="ساعات پاسخ‌گویی"
            title="کی به شما پاسخ می‌دهیم"
            lead="بازه‌های زیر برای برنامه‌ریزی شما آورده شده‌اند و جنبهٔ راهنما دارند؛ زمان دقیق پاسخ بسته به حجم پرسش‌ها می‌تواند متفاوت باشد."
          />

          <ul className="grid gap-4 sm:grid-cols-3">
            {HOURS.map((item) => {
              const Icon = item.icon;
              return (
                <li
                  key={item.title}
                  className="rounded-lg border border-border bg-surface p-5 shadow-[var(--shadow-xs)]"
                >
                  <IconTile tone="neutral">
                    <Icon size={20} />
                  </IconTile>
                  <h3 className="mt-3.5 text-caption font-semibold text-ink-muted">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-body font-bold text-ink">{item.value}</p>
                  {item.range && (
                    <p className="mt-0.5 text-caption text-ink-faint">
                      ساعت{" "}
                      <bdi className="nums" dir="ltr">
                        {toPersianDigits(item.range.from)}
                      </bdi>{" "}
                      تا{" "}
                      <bdi className="nums" dir="ltr">
                        {toPersianDigits(item.range.to)}
                      </bdi>
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </Section>

      {/* ──────────────── Account support lives in the app ──────────────── */}
      <Section tone="sunken" ariaLabel="پشتیبانی حساب در وب‌اپ">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <SectionHeading
            eyebrow="پشتیبانی حساب"
            title="پشتیبانی حساب، داخل وب‌اپ انجام می‌شود"
            lead="برای محافظت از حساب و دارایی شما، پرسش‌های مربوط به حساب، سفارش‌ها و موجودی پس از ورود و در محیط امن وب‌اپ پاسخ داده می‌شوند؛ نه از طریق کانال‌های عمومی."
          />

          <ul className="grid gap-4">
            {IN_APP_REASONS.map((reason) => {
              const Icon = reason.icon;
              return (
                <li
                  key={reason.title}
                  className="flex gap-4 rounded-lg border border-border bg-surface p-5 shadow-[var(--shadow-xs)]"
                >
                  <IconTile tone="neutral">
                    <Icon size={20} />
                  </IconTile>
                  <div>
                    <h3 className="text-body font-bold text-ink">{reason.title}</h3>
                    <p className="mt-1 text-caption leading-6 text-ink-muted">{reason.desc}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Self-serve first: FAQ + learning center */}
        <div className="mt-8 rounded-lg border border-border bg-surface p-5 shadow-[var(--shadow-xs)] sm:p-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <IconTile tone="gold">
                <IconBook size={20} />
              </IconTile>
              <div>
                <h3 className="text-body font-bold text-ink">
                  شاید پاسخ پرسش شما همین حالا آماده باشد
                </h3>
                <p className="mt-1 max-w-xl text-caption leading-6 text-ink-muted">
                  پیش از تماس، نگاهی به سوالات متداول و مرکز یادگیری بیندازید؛ بسیاری از پرسش‌های
                  رایج آنجا پاسخ داده شده‌اند.
                </p>
              </div>
            </div>
            <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
              <Cta href={MARKETING_ROUTES.faq} variant="outline" size="md">
                سوالات متداول
              </Cta>
              <Cta href={MARKETING_ROUTES.learn} variant="ghost" size="md">
                مرکز یادگیری
              </Cta>
            </div>
          </div>

          <ul className="mt-5 grid gap-2.5 border-t border-border pt-5 sm:grid-cols-2">
            <Bullet>راهنمای ورود، احراز هویت و شروع کار با صندوقچه.</Bullet>
            <Bullet>نحوهٔ خرید، فروش و پیگیری دارایی وزنی.</Bullet>
            <Bullet>توضیح کارمزدها و نحوهٔ نمایش مبلغ نهایی.</Bullet>
            <Bullet>امنیت، نگهداری و حریم خصوصی داده‌ها.</Bullet>
          </ul>
        </div>

        <p className="mt-6 text-caption leading-6 text-ink-faint">{DISCLAIMERS.risk}</p>
      </Section>

      {/* ──────────────── Closing CTA ──────────────── */}
      <CtaBand
        ariaLabel="ورود به صندوقچه و دریافت پشتیبانی"
        heading="پرسشی دربارهٔ حساب دارید؟"
        sub="وارد صندوقچه شوید تا پشتیبانی حساب، سفارش‌ها و دارایی شما در محیطی امن در دسترس باشد."
        primarySource="marketing_contact_final"
        primaryLabel="ورود به صندوقچه"
        secondaryHref={MARKETING_ROUTES.faq}
        secondaryLabel="سوالات متداول"
        note="ورود تنها با کد یک‌بارمصرف؛ ساده و امن."
      />
    </>
  );
}
