import { Section, SectionHeading } from "./Section";
import { IconTile } from "./MetalCard";
import { Cta } from "./Cta";
import { ICON_BY_KEY } from "./icons";
import { IconBadge } from "@/components/ui/icons";
import { SECURITY_POINTS, DISCLAIMERS } from "@/lib/marketing/content";
import { MARKETING_ROUTES } from "@/lib/marketing/routes";

/** Security & compliance preview (brief §8) with a licenses placeholder. */
export function SecurityPreview() {
  return (
    <Section tone="sunken" ariaLabel="امنیت و شفافیت">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-center">
        <SectionHeading
          eyebrow="امنیت و شفافیت"
          title="دارایی و اطلاعات شما، محافظت‌شده"
          lead="ورود امن، دفترکل تغییرناپذیر و کنترل دسترسی؛ شفافیت در صندوقچه یک شعار نیست، بخشی از طراحی است."
        />
        <ul className="grid gap-4 sm:grid-cols-2">
          {SECURITY_POINTS.map((point) => {
            const Icon = ICON_BY_KEY[point.icon];
            return (
              <li
                key={point.title}
                className="rounded-lg border border-border bg-surface p-5 shadow-[var(--shadow-xs)]"
              >
                <IconTile tone="neutral">
                  <Icon size={20} />
                </IconTile>
                <h3 className="mt-3.5 text-body font-bold text-ink">{point.title}</h3>
                <p className="mt-1 text-caption leading-6 text-ink-muted">{point.desc}</p>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Licenses placeholder */}
      <div className="mt-10 flex flex-col items-start gap-4 rounded-lg border border-dashed border-border-strong bg-surface px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="grid size-11 place-items-center rounded-md bg-surface-sunken text-ink-faint ring-1 ring-border">
            <IconBadge size={22} />
          </span>
          <div>
            <p className="text-body font-semibold text-ink">مجوزها و نمادهای اعتماد</p>
            <p className="mt-1 max-w-xl text-caption leading-6 text-ink-muted">
              {DISCLAIMERS.licenses}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 gap-2">
          <Cta href={MARKETING_ROUTES.security} variant="outline" size="md">
            جزئیات امنیت
          </Cta>
          <Cta href={MARKETING_ROUTES.licenses} variant="ghost" size="md">
            مجوزها
          </Cta>
        </div>
      </div>
    </Section>
  );
}
