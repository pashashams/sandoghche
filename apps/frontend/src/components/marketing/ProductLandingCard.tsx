import { Section, SectionHeading } from "./Section";
import { MetalCard, IconTile, Bullet } from "./MetalCard";
import { Cta } from "./Cta";
import { ICON_BY_KEY } from "./icons";
import { IconAlert } from "@/components/ui/icons";
import { PRODUCTS } from "@/lib/marketing/content";
import { MIN_ORDER_TOMAN, formatToman } from "@/lib/marketing/prices";
import { appEntry } from "@/lib/marketing/routes";

/** A single gold/silver product card (reused on home + product pages). */
export function ProductLandingCard({ metal }: { metal: "gold" | "silver" }) {
  const p = PRODUCTS[metal];
  const Icon = ICON_BY_KEY[metal];
  const tone = metal === "gold" ? "gold" : "silver";

  return (
    <MetalCard metal={metal} interactive className="flex h-full flex-col p-6">
      <div className="flex items-center gap-3">
        <IconTile tone={tone}>
          <Icon size={22} />
        </IconTile>
        <h3 className="text-h1 font-extrabold text-ink">{p.name}</h3>
      </div>
      <p className="mt-3 text-body leading-7 text-ink-muted">{p.tagline}</p>

      <ul className="mt-5 flex flex-col gap-2.5">
        {p.benefits.map((b) => (
          <Bullet key={b} tone={tone}>
            {b}
          </Bullet>
        ))}
      </ul>

      <div className="mt-5 flex items-start gap-2 rounded-md bg-warn-bg/70 px-3 py-2.5">
        <IconAlert size={17} className="mt-0.5 shrink-0 text-warn" />
        <p className="text-caption leading-6 text-ink">
          <span className="font-semibold">ریسک:</span> {p.risk}
        </p>
      </div>

      <p className="mt-5 text-caption text-ink-muted">
        شروع از{" "}
        <bdi className="nums font-bold text-ink" dir="ltr">
          {formatToman(MIN_ORDER_TOMAN)}
        </bdi>{" "}
        تومان
      </p>

      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <Cta href={appEntry(`marketing_product_${metal}`)} variant="gold" size="md">
          شروع سرمایه‌گذاری
        </Cta>
        <Cta href={p.href} variant="outline" size="md">
          بیشتر دربارهٔ {metal === "gold" ? "طلا" : "نقره"}
        </Cta>
      </div>
    </MetalCard>
  );
}

/** Home section showing both products side by side. */
export function ProductCardsSection() {
  return (
    <Section ariaLabel="محصولات صندوقچه">
      <SectionHeading
        eyebrow="طلا و نقره"
        title="دو راه برای پس‌انداز در فلزات گران‌بها"
        lead="هر دو به‌صورت وزنی و شفاف ثبت می‌شوند؛ متناسب با هدف و میزان ریسک‌پذیری خود انتخاب کنید."
      />
      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <ProductLandingCard metal="gold" />
        <ProductLandingCard metal="silver" />
      </div>
    </Section>
  );
}
