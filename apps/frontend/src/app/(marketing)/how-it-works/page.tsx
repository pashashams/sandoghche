import { pageMetadata } from "@/lib/marketing/seo";
import { Section, SectionHeading } from "@/components/marketing/Section";
import { Cta } from "@/components/marketing/Cta";
import { MetalCard, IconTile, Bullet } from "@/components/marketing/MetalCard";
import { CtaBand } from "@/components/marketing/CtaBand";
import { HowItWorks } from "@/components/marketing/HowItWorks";
import {
  IconPhone,
  IconScale,
  IconChartLine,
  IconTruck,
} from "@/components/marketing/icons";
import {
  IconUser,
  IconWallet,
  IconList,
  IconShield,
  IconChevronLeft,
} from "@/components/ui/icons";
import { appEntry, MARKETING_ROUTES } from "@/lib/marketing/routes";
import { DISCLAIMERS } from "@/lib/marketing/content";
import { toPersianDigits } from "@/lib/format";

export const metadata = pageMetadata({
  title: "چطور کار می‌کند",
  description:
    "صندوقچه چطور کار می‌کند؟ از ثبت‌نام و احراز هویت تا خرید، نگهداری وزنی و فروش طلا و نقره — مرحله‌به‌مرحله و شفاف.",
  path: "/how-it-works",
});

interface Prereq {
  icon: typeof IconPhone;
  title: string;
  desc: string;
}

const PREREQS: Prereq[] = [
  {
    icon: IconPhone,
    title: "شمارهٔ موبایل",
    desc: "ورود و ثبت‌نام تنها با شمارهٔ موبایل و کد یک‌بارمصرف انجام می‌شود؛ بدون رمز ثابت.",
  },
  {
    icon: IconUser,
    title: "احراز هویت",
    desc: "برای فعال‌شدن خرید و فروش، احراز هویت را یک‌بار تکمیل می‌کنید. این مرحله چند دقیقه طول می‌کشد.",
  },
  {
    icon: IconWallet,
    title: "کارت بانکی برای شارژ کیف پول",
    desc: "کیف پول ریالی خود را با کارت بانکی به‌نام خودتان شارژ می‌کنید تا برای خرید آماده باشد.",
  },
];

interface OwnershipPoint {
  step: number;
  icon: typeof IconScale;
  title: string;
  desc: string;
}

const OWNERSHIP_POINTS: OwnershipPoint[] = [
  {
    step: 1,
    icon: IconScale,
    title: "ثبت وزنی دارایی",
    desc: "هر خرید به‌صورت وزنی ثبت می‌شود؛ مالکیت شما بر حسب گرم و میلی‌گرم فلز گران‌بها مشخص است، نه فقط یک عدد ریالی.",
  },
  {
    step: 2,
    icon: IconList,
    title: "دفترکل تغییرناپذیر",
    desc: "هر خرید، فروش و انتقال یک‌بار و برای همیشه در دفترکل ثبت می‌شود. این رکوردها پاک یا بازنویسی نمی‌شوند.",
  },
  {
    step: 3,
    icon: IconChartLine,
    title: "موجودی قابل پیگیری",
    desc: "موجودی شما از روی همین دفتر محاسبه می‌شود؛ هر لحظه می‌توانید وزن دقیق، ارزش تقریبی و تاریخچهٔ تراکنش‌ها را ببینید.",
  },
];

export default function HowItWorksPage() {
  return (
    <>
      {/* (1) Hero */}
      <Section ariaLabel="معرفی نحوهٔ کار صندوقچه">
        <SectionHeading
          as="h1"
          eyebrow="چطور کار می‌کند"
          title="صندوقچه چطور کار می‌کند؟"
          lead="از ثبت‌نام و احراز هویت تا خرید، نگهداری وزنی و فروش طلا و نقره؛ مسیر کوتاه و شفاف است و همهٔ مراحل مالی در وب‌اپ انجام می‌شود."
        />
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Cta href={appEntry("marketing_how_it_works_hero")} variant="gold" size="lg">
            شروع سرمایه‌گذاری
          </Cta>
          <Cta
            href={MARKETING_ROUTES.security}
            variant="outline"
            size="lg"
            leftIcon={<IconChevronLeft size={18} />}
          >
            امنیت و نگهداری
          </Cta>
        </div>
      </Section>

      {/* (2a) The 5-step sequence — reuse the shared component */}
      <HowItWorks showHeading={false} showCta={false} tone="sunken" />

      {/* (2b) Prerequisites */}
      <Section ariaLabel="پیش‌نیازها">
        <SectionHeading
          eyebrow="پیش‌نیازها"
          title="برای شروع چه چیزی لازم است؟"
          lead="سه چیز ساده کافی است تا حساب شما فعال و آمادهٔ خرید شود."
        />
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PREREQS.map((item) => {
            const Icon = item.icon;
            return (
              <li
                key={item.title}
                className="rounded-lg border border-border bg-surface p-5 shadow-[var(--shadow-xs)]"
              >
                <IconTile tone="neutral">
                  <Icon size={20} />
                </IconTile>
                <h3 className="mt-3.5 text-body font-bold text-ink">{item.title}</h3>
                <p className="mt-1.5 text-caption leading-6 text-ink-muted">{item.desc}</p>
              </li>
            );
          })}
        </ul>
        <p className="mt-6 max-w-2xl text-caption leading-6 text-ink-faint">
          {DISCLAIMERS.risk}
        </p>
      </Section>

      {/* (2c) How ownership is recorded */}
      <Section tone="sunken" ariaLabel="ثبت دارایی شما">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-start">
          <SectionHeading
            eyebrow="مالکیت شفاف"
            title="دارایی شما چطور ثبت می‌شود"
            lead="در صندوقچه شما مالک وزن مشخصی از طلا یا نقره هستید. این مالکیت روی دفترکلی تغییرناپذیر نگهداری می‌شود تا همیشه قابل پیگیری و راستی‌آزمایی باشد."
          />
          <ol className="grid gap-4">
            {OWNERSHIP_POINTS.map((point) => {
              const Icon = point.icon;
              return (
                <li key={point.title}>
                  <MetalCard metal="gold" className="flex items-start gap-4">
                    <span
                      aria-hidden
                      className="nums mt-0.5 text-[1.5rem] font-extrabold leading-none text-gold-500/40"
                      dir="ltr"
                    >
                      {toPersianDigits(String(point.step).padStart(2, "0"))}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2.5">
                        <IconTile tone="gold" className="size-9">
                          <Icon size={18} />
                        </IconTile>
                        <h3 className="text-body font-bold text-ink">{point.title}</h3>
                      </div>
                      <p className="mt-2 text-caption leading-6 text-ink-muted">{point.desc}</p>
                    </div>
                  </MetalCard>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="mt-8 flex flex-col items-start gap-4 rounded-lg border border-border bg-surface p-5 shadow-[var(--shadow-xs)] sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-md bg-surface-sunken text-ink ring-1 ring-border">
              <IconShield size={22} />
            </span>
            <div>
              <p className="text-body font-semibold text-ink">می‌خواهید جزئیات نگهداری را بدانید؟</p>
              <p className="mt-1 max-w-xl text-caption leading-6 text-ink-muted">
                نحوهٔ کار دفترکل تغییرناپذیر، ورود امن و کنترل دسترسی در صفحهٔ امنیت توضیح داده شده است.
              </p>
            </div>
          </div>
          <Cta
            href={MARKETING_ROUTES.security}
            variant="outline"
            size="md"
            className="shrink-0"
            leftIcon={<IconChevronLeft size={18} />}
          >
            امنیت و نگهداری
          </Cta>
        </div>
      </Section>

      {/* (2d) Buying, selling, and physical delivery */}
      <Section ariaLabel="خرید، فروش و تحویل فیزیکی">
        <SectionHeading
          eyebrow="خرید، فروش و تحویل"
          title="هر زمان بخواهید، خرید و فروش کنید"
          lead="مدیریت دارایی کاملاً در اختیار شماست؛ بدون پیچیدگی و با کارمزد روشن پیش از هر سفارش."
        />
        <div className="mt-10 grid gap-5 lg:grid-cols-3">
          <MetalCard metal="gold">
            <div className="flex items-center gap-2.5">
              <IconTile tone="gold">
                <IconWallet size={20} />
              </IconTile>
              <h3 className="text-body font-bold text-ink">خرید</h3>
            </div>
            <ul className="mt-4 grid gap-2.5">
              <Bullet>مبلغ یا وزن دلخواه را انتخاب می‌کنید</Bullet>
              <Bullet>کارمزد و مبلغ نهایی پیش از تأیید نمایش داده می‌شود</Bullet>
              <Bullet>قیمت در لحظهٔ ثبت سفارش قفل می‌شود</Bullet>
            </ul>
          </MetalCard>

          <MetalCard metal="silver">
            <div className="flex items-center gap-2.5">
              <IconTile tone="silver">
                <IconChartLine size={20} />
              </IconTile>
              <h3 className="text-body font-bold text-ink">فروش</h3>
            </div>
            <ul className="mt-4 grid gap-2.5">
              <Bullet tone="silver">بخشی یا همهٔ دارایی را می‌فروشید</Bullet>
              <Bullet tone="silver">مبلغ حاصل به کیف پول ریالی شما اضافه می‌شود</Bullet>
              <Bullet tone="silver">موجودی کیف پول قابل برداشت است</Bullet>
            </ul>
          </MetalCard>

          <MetalCard metal="gold">
            <div className="flex items-center gap-2.5">
              <IconTile tone="neutral">
                <IconTruck size={20} />
              </IconTile>
              <h3 className="text-body font-bold text-ink">تحویل فیزیکی</h3>
              <span className="ms-auto rounded-full bg-info-bg px-2 py-0.5 text-caption font-semibold text-info">
                در صورت فعال‌بودن
              </span>
            </div>
            <p className="mt-4 text-caption leading-6 text-ink-muted">
              در صورت فعال‌بودن این قابلیت می‌توانید درخواست تحویل فیزیکی بدهید. شرایط، حداقل وزن و
              هزینه‌های احتمالی در زمان ارائهٔ این سرویس در وب‌اپ اعلام می‌شود.
            </p>
          </MetalCard>
        </div>
        <p className="mt-6 max-w-2xl text-caption leading-6 text-ink-faint">{DISCLAIMERS.price}</p>
      </Section>

      {/* (3) Closing CTA */}
      <CtaBand
        heading="مسیر روشن است؛ همین حالا شروع کنید"
        sub="با مبالغ کوچک شروع کنید، دارایی‌تان را وزنی و شفاف دنبال کنید و هر زمان خواستید بفروشید."
        primarySource="marketing_how_it_works_closing"
        secondaryHref={MARKETING_ROUTES.faq}
        secondaryLabel="سوالات متداول"
      />
    </>
  );
}
