import { cn } from "@/lib/cn";
import { formatAsset, formatMoney } from "@/lib/format";
import type { AssetBaseAmount, RialAmount } from "@/lib/types";

type MoneySize = "sm" | "md" | "lg" | "xl";

const valueSize: Record<MoneySize, string> = {
  sm: "text-caption",
  md: "text-body",
  lg: "text-h1",
  xl: "text-numeric-xl",
};

const unitSize: Record<MoneySize, string> = {
  sm: "text-[0.7rem]",
  md: "text-caption",
  lg: "text-caption",
  xl: "text-body",
};

/**
 * Render a Rial amount. The numeric value is bidi-isolated (<bdi>) so it stays
 * LTR inside RTL text, with tabular figures so live values never shift layout.
 * Tone is presentation only — signed coloring follows signed_amount.
 */
export function Money({
  rial,
  unit = "toman",
  size = "md",
  tone = "default",
  className,
}: {
  rial: RialAmount;
  unit?: "toman" | "rial";
  size?: MoneySize;
  tone?: "default" | "credit" | "debit" | "muted";
  className?: string;
}) {
  const { value, unit: unitLabel } = formatMoney(rial, { unit });
  const toneClass =
    tone === "credit"
      ? "text-credit"
      : tone === "debit"
        ? "text-debit"
        : tone === "muted"
          ? "text-ink-muted"
          : "text-ink";
  return (
    <span className={cn("inline-flex items-baseline gap-1", toneClass, className)}>
      <bdi className={cn("nums font-semibold", valueSize[size])} dir="ltr">
        {value}
      </bdi>
      <span className={cn("text-ink-muted font-normal", unitSize[size])}>
        {unitLabel}
      </span>
    </span>
  );
}

/** Render a GOLD18 amount (µg → mg/g) with its Persian unit. */
export function AssetAmount({
  base,
  gramScale,
  size = "md",
  tone = "default",
  className,
}: {
  base: AssetBaseAmount;
  gramScale: number;
  size?: MoneySize;
  tone?: "default" | "credit" | "debit" | "muted";
  className?: string;
}) {
  const { value, unit } = formatAsset(base, gramScale);
  const toneClass =
    tone === "credit"
      ? "text-credit"
      : tone === "debit"
        ? "text-debit"
        : tone === "muted"
          ? "text-ink-muted"
          : "text-ink";
  return (
    <span className={cn("inline-flex items-baseline gap-1", toneClass, className)}>
      <bdi className={cn("nums font-semibold", valueSize[size])} dir="ltr">
        {value}
      </bdi>
      <span className={cn("text-ink-muted font-normal", unitSize[size])}>
        {unit}
      </span>
    </span>
  );
}

/** A signed amount with the proper +/− and color (credit/debit) for timelines. */
export function SignedMoney({
  rial,
  size = "md",
  className,
}: {
  rial: RialAmount;
  size?: MoneySize;
  className?: string;
}) {
  const tone = rial > 0 ? "credit" : rial < 0 ? "debit" : "muted";
  const sign = rial > 0 ? "+" : "";
  const { value, unit } = formatMoney(rial, { unit: "toman" });
  return (
    <span
      className={cn(
        "inline-flex items-baseline gap-1",
        tone === "credit" ? "text-credit" : tone === "debit" ? "text-debit" : "text-ink-muted",
        className,
      )}
    >
      <bdi className={cn("nums font-semibold", valueSize[size])} dir="ltr">
        {sign}
        {value}
      </bdi>
      <span className="text-ink-muted text-[0.7rem] font-normal">{unit}</span>
    </span>
  );
}
