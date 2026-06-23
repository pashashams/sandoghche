import { Section } from "./Section";
import { Cta } from "./Cta";
import { IconChest, IconBook } from "./icons";
import { IconCheck, IconChevronLeft } from "@/components/ui/icons";
import { appEntry, MARKETING_ROUTES } from "@/lib/marketing/routes";

const APP_DOES = ["خرید و فروش", "کیف پول", "سفارش‌ها", "احراز هویت", "دارایی"];

/**
 * The "where do I enter the app?" bridge — the brief's centerpiece. Clearly
 * separates the site (information + trust) from the web app (the actual money
 * actions), then offers two large doors: learn more, or start now.
 */
export function AppEntryBridge() {
  return (
    <Section ariaLabel="ورود به وب‌اپ" tone="plain">
      <div className="rounded-xl border border-border bg-surface-sunken p-6 sm:p-10">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-balance text-display font-extrabold leading-[1.3] text-ink sm:text-[2rem]">
            برای خرید و مدیریت دارایی، وارد وب‌اپ صندوقچه شوید
          </h2>
          <p className="mt-4 text-balance text-[1.0625rem] leading-8 text-ink-muted">
            این وب‌سایت برای آشنایی و اعتماد است. خرید، فروش، کیف پول، سفارش‌ها و
            احراز هویت همگی در وب‌اپ انجام می‌شود.
          </p>
          <ul className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
            {APP_DOES.map((item) => (
              <li key={item} className="flex items-center gap-1.5 text-caption text-ink">
                <IconCheck size={16} className="text-gold-600" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="mx-auto mt-8 grid max-w-3xl gap-4 sm:grid-cols-2">
          {/* Door A — learn */}
          <div className="flex flex-col rounded-lg border border-border bg-surface p-6 shadow-[var(--shadow-xs)]">
            <span className="grid size-11 place-items-center rounded-md bg-surface-sunken text-ink ring-1 ring-border">
              <IconBook size={22} />
            </span>
            <h3 className="mt-4 text-h2 font-bold text-ink">تازه با صندوقچه آشنا شده‌ام</h3>
            <p className="mt-1.5 flex-1 text-caption leading-6 text-ink-muted">
              ابتدا ببینید صندوقچه چطور کار می‌کند و دارایی شما چگونه ثبت می‌شود.
            </p>
            <Cta
              href={MARKETING_ROUTES.howItWorks}
              variant="outline"
              size="lg"
              className="mt-5"
              leftIcon={<IconChevronLeft size={18} />}
            >
              نحوهٔ کار را ببینید
            </Cta>
          </div>

          {/* Door B — start */}
          <div className="relative flex flex-col overflow-hidden rounded-lg border border-gold-200 bg-surface p-6 shadow-[var(--shadow-sm)]">
            <span aria-hidden className="asset-rule absolute inset-x-0 top-0 h-[3px]" />
            <span className="grid size-11 place-items-center rounded-md bg-gold-50 text-gold-700 ring-1 ring-gold-200/70">
              <IconChest size={22} />
            </span>
            <h3 className="mt-4 text-h2 font-bold text-ink">آماده شروع هستم</h3>
            <p className="mt-1.5 flex-1 text-caption leading-6 text-ink-muted">
              با شمارهٔ موبایل وارد شوید، احراز هویت کنید و اولین خرید را انجام دهید.
            </p>
            <Cta
              href={appEntry("marketing_bridge_start")}
              variant="gold"
              size="lg"
              className="mt-5"
            >
              شروع سرمایه‌گذاری
            </Cta>
          </div>
        </div>
      </div>
    </Section>
  );
}
