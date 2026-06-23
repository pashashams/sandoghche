import Link from "next/link";
import { Container } from "./Section";
import { Cta } from "./Cta";
import { IconChest } from "./icons";
import { IconBadge } from "@/components/ui/icons";
import { FOOTER_SECTIONS, DISCLAIMERS } from "@/lib/marketing/content";
import { appEntry, MARKETING_ROUTES } from "@/lib/marketing/routes";

export function MarketingFooter() {
  return (
    // Bottom padding clears the mobile sticky CTA bar so footer content is never hidden.
    <footer className="border-t border-border bg-surface pb-28 lg:pb-0">
      <Container className="py-14">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_2fr]">
          {/* Brand + app entry */}
          <div className="max-w-sm">
            <Link href="/" aria-label="صندوقچه — خانه" className="flex items-center gap-2 text-ink">
              <span className="grid size-9 place-items-center rounded-md bg-gold-50 text-gold-700 ring-1 ring-gold-200/70">
                <IconChest size={22} />
              </span>
              <span className="text-h2 font-extrabold">صندوقچه</span>
            </Link>
            <p className="mt-4 text-body leading-7 text-ink-muted">
              پس‌انداز و سرمایه‌گذاری شفاف در طلا و نقره. این وب‌سایت برای آشنایی و
              اعتماد است؛ خرید، فروش و مدیریت دارایی در وب‌اپ انجام می‌شود.
            </p>
            <div className="mt-5 flex flex-col gap-2 sm:flex-row">
              <Cta href={appEntry("marketing_footer_start")} variant="gold" size="md">
                شروع سرمایه‌گذاری
              </Cta>
              <Cta href={appEntry("marketing_footer_login")} variant="outline" size="md">
                ورود به صندوقچه
              </Cta>
            </div>
          </div>

          {/* Link columns */}
          <nav aria-label="پیوندهای پاورقی" className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {FOOTER_SECTIONS.map((section) => (
              <div key={section.title}>
                <h2 className="text-caption font-bold text-ink">{section.title}</h2>
                <ul className="mt-3 flex flex-col gap-2.5">
                  {section.links.map((link) => (
                    <li key={`${section.title}-${link.label}`}>
                      <Link
                        href={link.href}
                        className="text-caption text-ink-muted transition-colors hover:text-ink"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        {/* Trust / licenses placeholder strip */}
        <div className="mt-12 rounded-lg border border-dashed border-border-strong bg-surface-sunken px-5 py-4">
          <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-md bg-surface text-ink-faint ring-1 ring-border">
                <IconBadge size={22} />
              </span>
              <p className="text-caption text-ink-muted">
                جایگاه نمایش مجوزها و نمادهای اعتماد — پس از دریافت در همین‌جا نمایش داده می‌شوند.
              </p>
            </div>
            <Link
              href={MARKETING_ROUTES.licenses}
              className="text-caption font-semibold text-gold-600 hover:text-gold-700"
            >
              مشاهدهٔ مجوزها
            </Link>
          </div>
        </div>

        {/* Legal bottom bar */}
        <div className="mt-10 border-t border-border pt-6">
          <p className="text-[0.78rem] leading-6 text-ink-faint">{DISCLAIMERS.risk}</p>
          <p className="mt-2 text-[0.78rem] leading-6 text-ink-faint">
            {DISCLAIMERS.licenses}
          </p>
          <div className="mt-4 flex flex-col items-start justify-between gap-2 text-[0.78rem] text-ink-faint sm:flex-row sm:items-center">
            <p>© {"۱۴۰۴"} صندوقچه — تمامی حقوق محفوظ است.</p>
            <div className="flex items-center gap-4">
              <Link href={MARKETING_ROUTES.risks} className="hover:text-ink-muted">
                افشای ریسک
              </Link>
              <Link href={MARKETING_ROUTES.security} className="hover:text-ink-muted">
                حریم خصوصی
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </footer>
  );
}
