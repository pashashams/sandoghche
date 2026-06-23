import Link from "next/link";
import { pageMetadata } from "@/lib/marketing/seo";
import { Section, SectionHeading } from "@/components/marketing/Section";
import { Cta } from "@/components/marketing/Cta";
import { CtaBand } from "@/components/marketing/CtaBand";
import { IconTile, Bullet } from "@/components/marketing/MetalCard";
import {
  IconBook,
  IconScale,
  IconChartLine,
  IconGem,
  ICON_BY_KEY,
} from "@/components/marketing/icons";
import {
  IconList,
  IconShield,
  IconChevronLeft,
  type IconProps,
} from "@/components/ui/icons";
import { appEntry, MARKETING_ROUTES } from "@/lib/marketing/routes";
import { DISCLAIMERS } from "@/lib/marketing/content";
import { toPersianDigits } from "@/lib/format";
import type { ComponentType } from "react";

export const metadata = pageMetadata({
  title: "آموزش",
  description:
    "مرکز یادگیری صندوقچه: مفاهیم پایهٔ پس‌انداز در طلا و نقره، عیار، کارمزد و اسپرد، و مدیریت ریسک — به زبان ساده.",
  path: "/learn",
});

type LessonTone = "gold" | "silver" | "neutral";

interface Lesson {
  icon: ComponentType<IconProps>;
  tone: LessonTone;
  title: string;
  body: string;
}

/** Self-contained mini-lessons — each is a short, plain explainer (no external article URLs). */
const LESSONS: Lesson[] = [
  {
    icon: ICON_BY_KEY.gold,
    tone: "gold",
    title: "چرا طلا و نقره؟",
    body:
      "طلا و نقره دارایی‌هایی فیزیکی‌اند که سال‌هاست برای حفظ ارزش پس‌انداز به کار می‌روند. در صندوقچه می‌توانید با مبالغ کوچک شروع کنید و بخشی از پس‌انداز خود را به فلز گران‌بها اختصاص دهید، بدون اینکه سکه یا شمش کامل بخرید.",
  },
  {
    icon: IconScale,
    tone: "gold",
    title: "عیار چیست؟",
    body:
      "عیار میزان خلوص طلا را نشان می‌دهد؛ طلای ۱۸ عیار یعنی هجده جزء از بیست‌وچهار جزء آن طلای خالص است. در صندوقچه دارایی شما به‌صورت وزنی و بر پایهٔ طلای ۱۸ عیار ثبت می‌شود تا مبنای محاسبه روشن باشد.",
  },
  {
    icon: ICON_BY_KEY.receipt,
    tone: "neutral",
    title: "کارمزد و اسپرد",
    body:
      "کارمزد، مبلغ کوچکی است که برای پردازش هر سفارش در نظر گرفته می‌شود. اسپرد هم فاصلهٔ طبیعی میان قیمت خرید و فروش است. هر دو پیش از تأیید سفارش به شما نشان داده می‌شوند تا دقیق بدانید چه می‌پردازید.",
  },
  {
    icon: IconChartLine,
    tone: "neutral",
    title: "نوسان و مدیریت ریسک",
    body:
      "قیمت فلزات گران‌بها بالا و پایین می‌رود و بازدهی تضمین‌شده‌ای ندارد. نگاه بلندمدت، تنوع در دارایی و سرمایه‌گذاری متناسب با توان مالی به کاهش فشار نوسان‌های کوتاه‌مدت کمک می‌کند.",
  },
  {
    icon: IconList,
    tone: "neutral",
    title: "مالکیت وزنی و دفترکل",
    body:
      "دارایی شما به‌صورت وزنی (گرم و میلی‌گرم) ثبت می‌شود و موجودی‌تان از روی دفتری تغییرناپذیر محاسبه می‌گردد. هر خرید و فروش یک‌بار و برای همیشه ثبت می‌شود و قابل پیگیری است.",
  },
  {
    icon: IconGem,
    tone: "silver",
    title: "طلا یا نقره؟",
    body:
      "طلا معمولاً نقدشوندگی بالاتر و نوسان کمتری دارد؛ نقره نقطهٔ ورود ارزان‌تری دارد اما نوسان و اسپرد بیشتری دارد. هر دو به‌صورت وزنی و شفاف ثبت می‌شوند و انتخاب میانشان به هدف و توان شما بستگی دارد.",
  },
];

interface DeepDive {
  icon: ComponentType<IconProps>;
  title: string;
  desc: string;
  href: string;
  cta: string;
}

/** Deep-dive cards link only to real, existing marketing pages. */
const DEEP_DIVES: DeepDive[] = [
  {
    icon: IconBook,
    title: "چطور کار می‌کند",
    desc: "از ثبت‌نام و احراز هویت تا خرید، پیگیری دارایی و فروش — مسیر کامل در چند گام ساده.",
    href: MARKETING_ROUTES.howItWorks,
    cta: "مطالعهٔ نحوهٔ کار",
  },
  {
    icon: ICON_BY_KEY.receipt,
    title: "کارمزدها",
    desc: "ساختار کارمزد، اسپرد خرید و فروش و اینکه چرا همه چیز پیش از تأیید سفارش روشن است.",
    href: MARKETING_ROUTES.fees,
    cta: "مطالعهٔ کارمزدها",
  },
  {
    icon: IconChartLine,
    title: "افشای ریسک",
    desc: "ریسک‌های اصلی سرمایه‌گذاری در فلزات گران‌بها و اصول کلی مدیریت آن‌ها، صادقانه و بدون بزرگ‌نمایی.",
    href: MARKETING_ROUTES.risks,
    cta: "مطالعهٔ افشای ریسک",
  },
  {
    icon: IconShield,
    title: "امنیت و نگهداری",
    desc: "ورود امن با کد یک‌بارمصرف، دفترکل تغییرناپذیر و کنترل دسترسی برای محافظت از حساب و دارایی شما.",
    href: MARKETING_ROUTES.security,
    cta: "مطالعهٔ امنیت",
  },
];

export default function LearnPage() {
  return (
    <>
      {/* (1) Hero */}
      <Section ariaLabel="مرکز یادگیری صندوقچه">
        <div className="grid items-center gap-10 lg:grid-cols-[1.15fr_1fr]">
          <SectionHeading
            as="h1"
            eyebrow="مرکز یادگیری"
            title="مرکز یادگیری صندوقچه"
            lead="مفاهیم پایهٔ پس‌انداز در طلا و نقره را به زبان ساده بخوانید: از عیار و کارمزد تا نوسان و مدیریت ریسک. هدف ما این است که با آگاهی تصمیم بگیرید."
          />

          {/* What you'll learn — at-a-glance index, plain bordered card. */}
          <aside
            aria-label="در این صفحه چه می‌آموزید"
            className="rounded-lg border border-border bg-surface p-5 shadow-[var(--shadow-xs)] lg:justify-self-end lg:max-w-sm"
          >
            <div className="flex items-center gap-2.5">
              <IconTile tone="gold">
                <IconBook size={20} />
              </IconTile>
              <span className="text-body font-bold text-ink">در این صفحه می‌آموزید</span>
            </div>
            <ul className="mt-4 space-y-2.5">
              <Bullet>چرا طلا و نقره و مفهوم عیار</Bullet>
              <Bullet>کارمزد و اسپرد چگونه کار می‌کنند</Bullet>
              <Bullet>نوسان قیمت و اصول مدیریت ریسک</Bullet>
              <Bullet tone="silver">مالکیت وزنی و انتخاب میان طلا و نقره</Bullet>
            </ul>
          </aside>
        </div>

        <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Cta
            href={appEntry("marketing_learn_hero")}
            variant="gold"
            size="lg"
            leftIcon={<IconChevronLeft size={18} />}
          >
            شروع سرمایه‌گذاری
          </Cta>
          <Cta href={MARKETING_ROUTES.howItWorks} variant="outline" size="lg">
            دیدن نحوهٔ کار
          </Cta>
        </div>
      </Section>

      {/* (2) Mini-lessons grid */}
      <Section tone="sunken" ariaLabel="درس‌های کوتاه">
        <SectionHeading
          eyebrow="مفاهیم پایه"
          title="شش درس کوتاه برای شروع"
          lead="هر درس در چند جمله توضیح می‌دهد؛ چیزی برای خرید کردن لازم نیست، فقط برای آشنایی."
        />

        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {LESSONS.map((lesson, i) => {
            const Icon = lesson.icon;
            return (
              <li
                key={lesson.title}
                className="flex flex-col rounded-lg border border-border bg-surface p-5 shadow-[var(--shadow-xs)]"
              >
                <div className="flex items-center justify-between">
                  <IconTile tone={lesson.tone}>
                    <Icon size={20} />
                  </IconTile>
                  <span
                    className="nums text-caption font-semibold text-ink-faint"
                    dir="ltr"
                    aria-hidden
                  >
                    {toPersianDigits(String(i + 1).padStart(2, "0"))}
                  </span>
                </div>
                <h3 className="mt-4 text-body font-bold text-ink">{lesson.title}</h3>
                <p className="mt-1.5 text-caption leading-6 text-ink-muted">{lesson.body}</p>
              </li>
            );
          })}
        </ul>

        <p
          className="mt-8 rounded-lg border border-border bg-surface p-4 text-caption leading-6 text-ink-muted"
          role="note"
        >
          {DISCLAIMERS.risk}
        </p>
      </Section>

      {/* (3) Continue reading — deep dives into real pages */}
      <Section ariaLabel="ادامهٔ مطالعه">
        <SectionHeading
          eyebrow="ادامهٔ مطالعه"
          title="عمیق‌تر بخوانید"
          lead="برای جزئیات بیشتر، به صفحه‌های اختصاصی سر بزنید."
        />

        <div className="mt-10 grid gap-5 sm:grid-cols-2">
          {DEEP_DIVES.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="group flex flex-col rounded-lg border border-border bg-surface p-5 shadow-[var(--shadow-xs)] transition-shadow duration-200 hover:shadow-[var(--shadow-md)] focus-visible:shadow-[var(--shadow-md)] focus-visible:outline-none"
              >
                <div className="flex items-center justify-between gap-3">
                  <IconTile tone="neutral">
                    <Icon size={20} />
                  </IconTile>
                  <IconChevronLeft
                    size={18}
                    className="text-ink-faint transition-transform duration-200 group-hover:-translate-x-1"
                    aria-hidden
                  />
                </div>
                <h3 className="mt-4 text-body font-bold text-ink">{item.title}</h3>
                <p className="mt-1.5 grow text-caption leading-6 text-ink-muted">{item.desc}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-caption font-semibold text-gold-600 group-hover:text-gold-700">
                  {item.cta}
                  <span aria-hidden>←</span>
                </span>
              </Link>
            );
          })}
        </div>

        <p className="mt-8 text-caption leading-6 text-ink-muted">
          پاسخ پرسش‌های رایج را هم در{" "}
          <Link
            href={MARKETING_ROUTES.faq}
            className="font-semibold text-gold-600 hover:text-gold-700"
          >
            سوالات متداول
          </Link>{" "}
          می‌یابید.
        </p>
      </Section>

      {/* (4) Closing CTA */}
      <CtaBand
        heading="با آگاهی شروع کنید"
        sub="حالا که مفاهیم پایه را می‌دانید، می‌توانید با مبالغ کوچک شروع کنید و دارایی خود را به‌صورت شفاف دنبال کنید."
        primarySource="marketing_learn_final"
        secondaryHref={MARKETING_ROUTES.faq}
        secondaryLabel="سوالات متداول"
        ariaLabel="آماده برای شروع"
      />
    </>
  );
}
