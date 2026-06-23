import Link from "next/link";
import { Section, SectionHeading } from "./Section";
import { IconPlus } from "@/components/ui/icons";
import { FAQ_ITEMS, type FaqItem } from "@/lib/marketing/content";
import { MARKETING_ROUTES } from "@/lib/marketing/routes";

/**
 * FAQ accordion built on native <details>/<summary> — keyboard accessible and
 * fully functional with zero client JS. Reusable: the home page passes a preview
 * subset; /faq passes the full list.
 */
export function FAQSection({
  items = FAQ_ITEMS.slice(0, 6),
  showHeading = true,
  moreHref = MARKETING_ROUTES.faq,
  moreLabel = "همهٔ سوالات متداول",
  tone = "plain",
}: {
  items?: FaqItem[];
  showHeading?: boolean;
  moreHref?: string | null;
  moreLabel?: string;
  tone?: "plain" | "sunken";
}) {
  return (
    <Section id="faq" tone={tone} ariaLabel="سوالات متداول">
      {showHeading && (
        <SectionHeading
          eyebrow="سوالات متداول"
          title="پاسخ پرسش‌های رایج"
          lead="اگر پاسخ پرسش خود را پیدا نکردید، با پشتیبانی در تماس باشید."
        />
      )}

      <div className="mt-10 grid gap-3 lg:mx-auto lg:max-w-3xl">
        {items.map((item) => (
          <details
            key={item.q}
            className="group overflow-hidden rounded-lg border border-border bg-surface shadow-[var(--shadow-xs)]"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-body font-semibold text-ink [&::-webkit-details-marker]:hidden">
              <span>{item.q}</span>
              <IconPlus
                size={20}
                className="shrink-0 text-ink-muted transition-transform duration-200 group-open:rotate-45"
              />
            </summary>
            <div className="px-5 pb-5 pt-0 text-body leading-7 text-ink-muted">{item.a}</div>
          </details>
        ))}
      </div>

      {moreHref && (
        <div className="mt-8 text-center">
          <Link
            href={moreHref}
            className="text-body font-semibold text-gold-600 hover:text-gold-700"
          >
            {moreLabel} ←
          </Link>
        </div>
      )}
    </Section>
  );
}
