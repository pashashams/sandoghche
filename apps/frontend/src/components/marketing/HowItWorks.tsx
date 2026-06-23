import { Section, SectionHeading } from "./Section";
import { IconTile } from "./MetalCard";
import { Cta } from "./Cta";
import { ICON_BY_KEY } from "./icons";
import { HOW_STEPS } from "@/lib/marketing/content";
import { appEntry } from "@/lib/marketing/routes";
import { toPersianDigits } from "@/lib/format";

/**
 * How it works — a true 5-step sequence, so the numbered markers (۰۱…۰۵) encode
 * real order rather than decorate. `showCta`/`showHeading` let dedicated pages
 * reuse the steps without duplicating chrome.
 */
export function HowItWorks({
  showHeading = true,
  showCta = true,
  tone = "plain",
}: {
  showHeading?: boolean;
  showCta?: boolean;
  tone?: "plain" | "sunken";
}) {
  return (
    <Section id="how-it-works" tone={tone} ariaLabel="نحوهٔ کار صندوقچه">
      {showHeading && (
        <SectionHeading
          eyebrow="چطور کار می‌کند"
          title="از ثبت‌نام تا دارایی، در چند گام ساده"
          lead="مسیر روشن و کوتاه است؛ همهٔ مراحل مالی در وب‌اپ انجام می‌شود."
        />
      )}

      <ol className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
        {HOW_STEPS.map((step, i) => {
          const Icon = ICON_BY_KEY[step.icon];
          return (
            <li
              key={step.title}
              className="relative rounded-lg border border-border bg-surface p-5 shadow-[var(--shadow-xs)]"
            >
              <div className="flex items-center justify-between">
                <span className="nums text-[2rem] font-extrabold leading-none text-gold-500/35" dir="ltr">
                  {toPersianDigits(String(i + 1).padStart(2, "0"))}
                </span>
                <IconTile tone="gold">
                  <Icon size={20} />
                </IconTile>
              </div>
              <h3 className="mt-4 text-body font-bold text-ink">{step.title}</h3>
              <p className="mt-1.5 text-caption leading-6 text-ink-muted">{step.desc}</p>
            </li>
          );
        })}
      </ol>

      {showCta && (
        <div className="mt-10 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
          <Cta href={appEntry("marketing_howitworks_start")} variant="gold" size="lg">
            شروع سرمایه‌گذاری
          </Cta>
          <p className="text-caption text-ink-muted">
            ثبت‌نام و احراز هویت در چند دقیقه انجام می‌شود.
          </p>
        </div>
      )}
    </Section>
  );
}
