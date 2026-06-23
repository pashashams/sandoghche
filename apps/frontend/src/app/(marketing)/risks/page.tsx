import { Section, SectionHeading } from "@/components/marketing/Section";
import { Cta } from "@/components/marketing/Cta";
import { CtaBand } from "@/components/marketing/CtaBand";
import { IconTile, Bullet } from "@/components/marketing/MetalCard";
import { IconChartLine, IconScale, IconBook } from "@/components/marketing/icons";
import {
  IconAlert,
  IconClock,
  IconShield,
  IconChevronLeft,
  IconCoins,
  IconRefresh,
} from "@/components/ui/icons";
import { MARKETING_ROUTES } from "@/lib/marketing/routes";
import { DISCLAIMERS } from "@/lib/marketing/content";
import { pageMetadata } from "@/lib/marketing/seo";

export const metadata = pageMetadata({
  title: "افشای ریسک",
  description:
    "افشای ساده و صادقانهٔ ریسک سرمایه‌گذاری در طلا و نقره: نوسان قیمت، نبود بازده تضمین‌شده، اسپرد و نقدشوندگی.",
  path: "/risks",
});

interface RiskItem {
  icon: typeof IconAlert;
  title: string;
  desc: string;
}

const RISK_ITEMS: RiskItem[] = [
  {
    icon: IconChartLine,
    title: "نوسان قیمت بازار",
    desc: "قیمت طلا و نقره دائماً تغییر می‌کند و به عوامل جهانی و داخلی وابسته است. ارزش دارایی شما می‌تواند در کوتاه‌مدت کم یا زیاد شود.",
  },
  {
    icon: IconCoins,
    title: "نبود بازده تضمین‌شده",
    desc: "هیچ سود یا بازدهی تضمین‌شده‌ای وجود ندارد. عملکرد گذشتهٔ بازار تضمینی برای آینده نیست و ممکن است بخشی از سرمایهٔ خود را از دست بدهید.",
  },
  {
    icon: IconScale,
    title: "اسپرد خرید و فروش",
    desc: "میان قیمت خرید و فروش فاصله‌ای (اسپرد) وجود دارد. این فاصله در نقره معمولاً بیشتر از طلاست و بر بازده واقعی شما اثر می‌گذارد.",
  },
  {
    icon: IconClock,
    title: "نقدشوندگی و زمان فروش",
    desc: "اگرچه فروش معمولاً سریع است، در شرایط خاص بازار ممکن است قیمت یا زمان نقد شدن دارایی مطابق انتظار شما نباشد.",
  },
  {
    icon: IconShield,
    title: "ریسک‌های عملیاتی و مقرراتی",
    desc: "تغییر مقررات، توقف‌های فنی یا رویدادهای عملیاتی می‌تواند بر دسترسی، خرید و فروش اثر بگذارد. ما برای کاهش این ریسک‌ها می‌کوشیم اما حذف کامل آن‌ها ممکن نیست.",
  },
];

interface ManageItem {
  icon: typeof IconAlert;
  title: string;
  desc: string;
}

const MANAGE_ITEMS: ManageItem[] = [
  {
    icon: IconClock,
    title: "افق بلندمدت",
    desc: "نوسان‌های کوتاه‌مدت بخشی طبیعی از بازار است. نگاه بلندمدت به پس‌انداز کمک می‌کند تصمیم‌های احساسی در روزهای پرنوسان کمتر شود.",
  },
  {
    icon: IconRefresh,
    title: "تنوع در دارایی",
    desc: "تکیه بر یک دارایی، ریسک را متمرکز می‌کند. تقسیم پس‌انداز میان دارایی‌های مختلف می‌تواند نوسان کلی سبد شما را کمتر کند.",
  },
  {
    icon: IconScale,
    title: "سرمایه‌گذاری متناسب با توان",
    desc: "تنها مبلغی را وارد کنید که برای دورهٔ موردنظر به آن نیاز فوری ندارید. سرمایه‌گذاری متناسب با توان مالی، فشار تصمیم‌گیری را کم می‌کند.",
  },
  {
    icon: IconBook,
    title: "آگاهی پیش از تصمیم",
    desc: "پیش از خرید، شرایط، کارمزدها و اسپرد را بشناسید. تصمیم آگاهانه از تصمیم شتاب‌زده ارزشمندتر است.",
  },
];

export default function RisksPage() {
  return (
    <>
      {/* (1) Hero */}
      <Section ariaLabel="افشای ریسک">
        <SectionHeading
          as="h1"
          eyebrow="افشای ریسک"
          title="آنچه باید دربارهٔ ریسک بدانید"
          lead={DISCLAIMERS.risk}
        />
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Cta
            href={MARKETING_ROUTES.howItWorks}
            variant="outline"
            size="lg"
            leftIcon={<IconChevronLeft size={18} />}
          >
            مطالعهٔ نحوهٔ کار
          </Cta>
          <p className="text-caption leading-6 text-ink-muted">
            این صفحه را با حوصله بخوانید؛ شفافیت دربارهٔ ریسک، بخشی از اعتمادسازی است.
          </p>
        </div>
      </Section>

      {/* (2) Risk cards */}
      <Section tone="sunken" ariaLabel="ریسک‌های اصلی">
        <SectionHeading
          eyebrow="بدانید"
          title="ریسک‌های اصلی سرمایه‌گذاری در فلزات گران‌بها"
          lead="این موارد را ساده و بدون بزرگ‌نمایی یا کم‌اهمیت‌جلوه‌دادن توضیح داده‌ایم."
        />
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {RISK_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <li
                key={item.title}
                className="rounded-lg border border-border bg-surface p-5 shadow-[var(--shadow-xs)]"
              >
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden
                    className="inline-grid size-11 shrink-0 place-items-center rounded-md bg-warn-bg text-warn ring-1 ring-warn/20"
                  >
                    <IconAlert size={20} />
                  </span>
                  <span aria-hidden className="text-warn">
                    <Icon size={22} />
                  </span>
                </div>
                <h3 className="mt-4 text-body font-bold text-ink">{item.title}</h3>
                <p className="mt-1.5 text-caption leading-6 text-ink-muted">{item.desc}</p>
              </li>
            );
          })}
        </ul>
      </Section>

      {/* (3) Managing risk */}
      <Section ariaLabel="مدیریت ریسک">
        <SectionHeading
          eyebrow="رویکرد سنجیده"
          title="چطور ریسک خود را مدیریت کنیم"
          lead="این‌ها اصول کلی و آموزشی هستند، نه توصیهٔ سرمایه‌گذاری و نه تضمینی برای نتیجه."
        />
        <ul className="mt-10 grid gap-5 sm:grid-cols-2">
          {MANAGE_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <li
                key={item.title}
                className="rounded-lg border border-border bg-surface p-5 shadow-[var(--shadow-xs)]"
              >
                <IconTile tone="neutral">
                  <Icon size={20} />
                </IconTile>
                <h3 className="mt-4 text-body font-bold text-ink">{item.title}</h3>
                <p className="mt-1.5 text-caption leading-6 text-ink-muted">{item.desc}</p>
              </li>
            );
          })}
        </ul>

        <div className="mt-8 rounded-lg border border-border bg-surface-sunken p-5">
          <ul className="grid gap-2.5 sm:grid-cols-2">
            <Bullet>کارمزد و مبلغ نهایی پیش از تأیید هر سفارش نمایش داده می‌شود.</Bullet>
            <Bullet>موجودی شما به‌صورت وزنی و قابل پیگیری ثبت می‌شود.</Bullet>
            <Bullet>هر زمان بخواهید می‌توانید بخشی یا همهٔ دارایی را بفروشید.</Bullet>
            <Bullet>قیمت نهایی در لحظهٔ ثبت سفارش در وب‌اپ مشخص می‌شود.</Bullet>
          </ul>
        </div>
      </Section>

      {/* (4) Closing CTA */}
      <CtaBand
        ariaLabel="پیش از سرمایه‌گذاری"
        heading="پیش از سرمایه‌گذاری بخوانید"
        sub="سرمایه‌گذاری در طلا و نقره می‌تواند بخشی از یک پس‌انداز سنجیده باشد، اما با ریسک همراه است و بازدهی آن تضمین‌شده نیست. با آگاهی، صبر و تصمیم متناسب با شرایط خود وارد شوید."
        primarySource="marketing_risks_close"
        secondaryHref={MARKETING_ROUTES.howItWorks}
        secondaryLabel="مطالعهٔ نحوهٔ کار"
        note={DISCLAIMERS.price}
      />
    </>
  );
}
