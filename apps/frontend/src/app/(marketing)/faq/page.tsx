import { pageMetadata } from "@/lib/marketing/seo";
import { Section, SectionHeading } from "@/components/marketing/Section";
import { Cta } from "@/components/marketing/Cta";
import { MetalCard, IconTile } from "@/components/marketing/MetalCard";
import { FAQSection } from "@/components/marketing/FAQSection";
import { CtaBand } from "@/components/marketing/CtaBand";
import { IconScale, IconLock, IconTruck } from "@/components/marketing/icons";
import {
  IconList,
  IconWallet,
  IconChevronLeft,
} from "@/components/ui/icons";
import { appEntry, MARKETING_ROUTES } from "@/lib/marketing/routes";
import { FAQ_ITEMS, DISCLAIMERS } from "@/lib/marketing/content";
import { toPersianDigits } from "@/lib/format";

export const metadata = pageMetadata({
  title: "سوالات متداول",
  description:
    "پاسخ پرسش‌های رایج دربارهٔ صندوقچه: مالکیت طلا و نقره، حداقل خرید، کارمزدها، ورود به وب‌اپ و تحویل فیزیکی.",
  path: "/faq",
});

interface Topic {
  icon: typeof IconScale;
  title: string;
  desc: string;
  href: string;
  cta: string;
}

const TOPICS: Topic[] = [
  {
    icon: IconScale,
    title: "مالکیت و ثبت دارایی",
    desc: "دارایی شما چطور به‌صورت وزنی ثبت و روی دفترکل تغییرناپذیر نگهداری می‌شود.",
    href: MARKETING_ROUTES.howItWorks,
    cta: "نحوهٔ کار را ببینید",
  },
  {
    icon: IconWallet,
    title: "کارمزدها و قیمت",
    desc: "کارمزد هر سفارش پیش از تأیید نمایش داده می‌شود؛ هیچ هزینهٔ پنهانی نیست.",
    href: MARKETING_ROUTES.fees,
    cta: "صفحهٔ کارمزدها",
  },
  {
    icon: IconLock,
    title: "امنیت و نگهداری",
    desc: "ورود امن با کد یک‌بارمصرف، کنترل دسترسی و دفترکل تغییرناپذیر دارایی.",
    href: MARKETING_ROUTES.security,
    cta: "امنیت و نگهداری",
  },
  {
    icon: IconTruck,
    title: "افشای ریسک",
    desc: "نوسان قیمت طلا و نقره و نکاتی که پیش از سرمایه‌گذاری باید بدانید.",
    href: MARKETING_ROUTES.risks,
    cta: "افشای ریسک",
  },
];

export default function FaqPage() {
  return (
    <>
      {/* (1) Hero */}
      <Section ariaLabel="سوالات متداول دربارهٔ صندوقچه">
        <SectionHeading
          as="h1"
          eyebrow="سوالات متداول"
          title="هر چه دربارهٔ صندوقچه می‌خواهید بدانید"
          lead="پاسخ پرسش‌های رایج دربارهٔ مالکیت طلا و نقره، حداقل خرید، کارمزدها، ورود به وب‌اپ و تحویل فیزیکی را این‌جا گرد آورده‌ایم."
        />
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Cta href={appEntry("marketing_faq_hero")} variant="gold" size="lg">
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

        <p className="mt-6 inline-flex items-center gap-2 text-caption text-ink-muted">
          <IconList size={16} className="text-gold-600" />
          <span>
            <bdi className="nums" dir="ltr">
              {toPersianDigits(FAQ_ITEMS.length)}
            </bdi>{" "}
            پرسش پرتکرار، با پاسخ‌های کوتاه و روشن
          </span>
        </p>
      </Section>

      {/* (2) The full FAQ accordion — reuse the shared component */}
      <FAQSection items={FAQ_ITEMS} showHeading={false} moreHref={null} tone="sunken" />

      {/* (3) Topic shortcuts — deeper answers live on dedicated pages */}
      <Section ariaLabel="موضوع‌های مرتبط">
        <SectionHeading
          eyebrow="جزئیات بیشتر"
          title="پاسخ کامل‌تر را کجا پیدا کنم؟"
          lead="برای هر موضوع یک صفحهٔ اختصاصی داریم که با جزئیات بیشتری به آن پرداخته است."
        />
        <ul className="mt-10 grid gap-5 sm:grid-cols-2">
          {TOPICS.map((topic) => {
            const Icon = topic.icon;
            return (
              <li key={topic.title}>
                <MetalCard
                  metal="gold"
                  interactive
                  className="flex h-full flex-col p-6"
                >
                  <div className="flex items-center gap-3">
                    <IconTile tone="neutral">
                      <Icon size={20} />
                    </IconTile>
                    <h3 className="text-body font-bold text-ink">{topic.title}</h3>
                  </div>
                  <p className="mt-3 flex-1 text-caption leading-6 text-ink-muted">
                    {topic.desc}
                  </p>
                  <Cta
                    href={topic.href}
                    variant="ghost"
                    size="md"
                    className="mt-4 self-start ps-0 pe-0 text-gold-600 hover:bg-transparent hover:text-gold-700"
                    leftIcon={<IconChevronLeft size={18} />}
                  >
                    {topic.cta}
                  </Cta>
                </MetalCard>
              </li>
            );
          })}
        </ul>
        <p className="mt-6 max-w-2xl text-caption leading-6 text-ink-faint">
          {DISCLAIMERS.risk}
        </p>
      </Section>

      {/* (4) Closing — didn't find your answer? */}
      <CtaBand
        heading="پاسخ خود را پیدا نکردید؟"
        sub="تیم پشتیبانی صندوقچه همراه شماست. پرسش خود را بپرسید یا همین حالا وارد وب‌اپ شوید و اولین خرید را انجام دهید."
        primarySource="marketing_faq_closing"
        secondaryHref={MARKETING_ROUTES.contact}
        secondaryLabel="تماس با پشتیبانی"
      />
    </>
  );
}
