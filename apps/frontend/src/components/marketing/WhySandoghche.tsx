import { Section, SectionHeading } from "./Section";
import { IconTile } from "./MetalCard";
import { ICON_BY_KEY } from "./icons";
import { WHY_ITEMS } from "@/lib/marketing/content";

/** Why Sandoghche (brief §6) — value-prop grid. */
export function WhySandoghche() {
  return (
    <Section ariaLabel="چرا صندوقچه">
      <SectionHeading
        eyebrow="چرا صندوقچه"
        title="پس‌اندازی که می‌توانید به آن اعتماد کنید"
        lead="شفافیت، سادگی و کنترل؛ از کارمزد روشن تا دفترکل قابل پیگیری."
      />
      <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {WHY_ITEMS.map((item) => {
          const Icon = ICON_BY_KEY[item.icon];
          return (
            <li
              key={item.title}
              className="rounded-lg border border-border bg-surface p-5 shadow-[var(--shadow-xs)]"
            >
              <IconTile tone="gold">
                <Icon size={20} />
              </IconTile>
              <h3 className="mt-4 text-body font-bold text-ink">{item.title}</h3>
              <p className="mt-1.5 text-caption leading-6 text-ink-muted">{item.desc}</p>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
