import { Container } from "./Section";
import { IconTile } from "./MetalCard";
import { ICON_BY_KEY } from "./icons";
import { TRUST_ITEMS } from "@/lib/marketing/content";

/** Compact trust band under the hero (brief §2). */
export function TrustStrip() {
  return (
    <section aria-label="نکات اعتماد" className="border-y border-border bg-surface-sunken/60">
      <Container className="py-7">
        <ul className="grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-3 lg:grid-cols-5">
          {TRUST_ITEMS.map((item) => {
            const Icon = ICON_BY_KEY[item.icon];
            return (
              <li key={item.title} className="flex items-start gap-3">
                <IconTile tone="gold" className="size-10">
                  <Icon size={20} />
                </IconTile>
                <div className="min-w-0">
                  <p className="text-caption font-bold text-ink">{item.title}</p>
                  <p className="mt-0.5 text-[0.72rem] leading-5 text-ink-muted">{item.sub}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
