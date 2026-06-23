import { Container } from "./Section";
import { Cta } from "./Cta";
import { appEntry } from "@/lib/marketing/routes";

/**
 * Shared closing call-to-action band. Light-first premium treatment — a warm
 * gold-pale panel with the signature gold hairline (NOT a heavy dark block), so
 * it reads as premium in both themes. Replaces the old near-black `bg-ink` bands.
 */
export function CtaBand({
  heading,
  sub,
  primarySource,
  primaryLabel = "شروع سرمایه‌گذاری",
  secondaryHref,
  secondaryLabel,
  note,
  ariaLabel = "شروع کار با صندوقچه",
}: {
  heading: string;
  sub?: string;
  primarySource: string;
  primaryLabel?: string;
  secondaryHref?: string;
  secondaryLabel?: string;
  note?: React.ReactNode;
  ariaLabel?: string;
}) {
  return (
    <section aria-label={ariaLabel} className="py-16 sm:py-20 lg:py-24">
      <Container>
        <div className="relative overflow-hidden rounded-2xl border border-gold-200 bg-gold-50 px-6 py-12 text-center sm:px-12 sm:py-16">
          <span aria-hidden className="asset-rule absolute inset-x-0 top-0 h-[3px]" />
          <div aria-hidden className="brand-glow pointer-events-none absolute inset-0 opacity-70" />
          <div className="relative">
            <h2 className="text-balance text-[1.75rem] font-extrabold leading-[1.3] text-ink sm:text-[2.25rem]">
              {heading}
            </h2>
            {sub && (
              <p className="mx-auto mt-4 max-w-xl text-balance text-[1.0625rem] leading-8 text-ink-muted">
                {sub}
              </p>
            )}
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Cta href={appEntry(primarySource)} variant="gold" size="lg">
                {primaryLabel}
              </Cta>
              {secondaryHref && secondaryLabel && (
                <Cta href={secondaryHref} variant="outline" size="lg">
                  {secondaryLabel}
                </Cta>
              )}
            </div>
            {note && (
              <p className="mx-auto mt-6 max-w-md text-caption leading-6 text-ink-muted">{note}</p>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
