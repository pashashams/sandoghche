/**
 * The SINGLE conversion point for financial presentation (docs 002 §3, 004 §G).
 *
 * Rules:
 *  - Store/transport are always integers in base units. Formatting is display-only.
 *  - Rial → Toman is a /10 display transform; storage stays Rial.
 *  - Gold: < 1000 mg → mg, ≥ 1000 mg → g (≤3 decimals). µg is never shown raw.
 *  - Digits Persian (۰–۹), thousands «٬», decimal «٫».
 *  - Inputs are entered in Latin then read back in Persian (toLatinDigits/…).
 */

import { GRAM_IN_BASE, type AssetBaseAmount, type RialAmount } from "@/lib/types";

const FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"] as const;
const THOUSANDS = "٬"; // U+066C
const DECIMAL = "٫"; // U+066B

/** Convert any ASCII digits in a string to Persian digits. */
export function toPersianDigits(input: string | number): string {
  return String(input).replace(/[0-9]/g, (d) => FA_DIGITS[Number(d)]!);
}

/** Convert Persian/Arabic-Indic digits back to Latin (for input handling). */
export function toLatinDigits(input: string): string {
  return input
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
}

/** Group an integer's digits in threes with the Persian thousands separator. */
function groupDigits(intStr: string): string {
  return intStr.replace(/\B(?=(\d{3})+(?!\d))/g, THOUSANDS);
}

export interface MoneyParts {
  /** Persian-digit, grouped value (no unit). */
  value: string;
  unit: "تومان" | "ریال";
}

/**
 * Format an integer Rial amount. Default display unit is Toman (the /10 view).
 * Pass { unit: "rial" } to keep Rial.
 */
export function formatMoney(
  rial: RialAmount,
  opts: { unit?: "toman" | "rial" } = {},
): MoneyParts {
  const useToman = opts.unit !== "rial";
  const sign = rial < 0 ? "−" : "";
  const abs = Math.abs(rial);
  const displayValue = useToman ? Math.floor(abs / 10) : abs;
  return {
    value: sign + toPersianDigits(groupDigits(String(displayValue))),
    unit: useToman ? "تومان" : "ریال",
  };
}

/** Convenience: a single string «۱٬۲۳۴ تومان». */
export function formatMoneyText(
  rial: RialAmount,
  opts: { unit?: "toman" | "rial" } = {},
): string {
  const { value, unit } = formatMoney(rial, opts);
  return `${value} ${unit}`;
}

export interface AssetParts {
  value: string;
  unit: "گرم" | "میلی‌گرم";
  unitShort: "گرم" | "م‌گ";
}

function trimDecimals(n: number, maxDp: number): string {
  const fixed = n.toFixed(maxDp);
  // strip trailing zeros and a dangling dot
  const trimmed = fixed.replace(/\.?0+$/, "");
  const [intPart, decPart] = trimmed.split(".");
  const grouped = groupDigits(intPart ?? "0");
  const out = decPart ? `${grouped}${DECIMAL}${decPart}` : grouped;
  return toPersianDigits(out);
}

/**
 * Format an integer µg asset amount. Uses the asset's gram scale (no hard-coded
 * constant other than GRAM_IN_BASE). < 1000 mg → mg, otherwise grams (≤3 dp).
 */
export function formatAsset(
  baseMicroGram: AssetBaseAmount,
  gramScale: number = GRAM_IN_BASE,
): AssetParts {
  const mgScale = gramScale / 1000; // µg per mg
  const sign = baseMicroGram < 0 ? "−" : "";
  const absBase = Math.abs(baseMicroGram);
  const mg = absBase / mgScale;

  if (mg < 1000) {
    return {
      value: sign + trimDecimals(mg, 3),
      unit: "میلی‌گرم",
      unitShort: "م‌گ",
    };
  }
  const grams = absBase / gramScale;
  return { value: sign + trimDecimals(grams, 3), unit: "گرم", unitShort: "گرم" };
}

export function formatAssetText(
  baseMicroGram: AssetBaseAmount,
  gramScale: number = GRAM_IN_BASE,
): string {
  const { value, unit } = formatAsset(baseMicroGram, gramScale);
  return `${value} ${unit}`;
}

// ─── Date / time (Jalali via Intl; deterministic given the input) ─────────────

const dateFmt = new Intl.DateTimeFormat("fa-IR", {
  year: "numeric",
  month: "long",
  day: "numeric",
});
const timeFmt = new Intl.DateTimeFormat("fa-IR", {
  hour: "2-digit",
  minute: "2-digit",
});

export function formatDateFa(iso: string): string {
  return dateFmt.format(new Date(iso));
}

export function formatTimeFa(iso: string): string {
  return timeFmt.format(new Date(iso));
}

export function formatDateTimeFa(iso: string): string {
  return `${formatDateFa(iso)} — ${formatTimeFa(iso)}`;
}

/**
 * Relative Persian time. Pure: compares against an explicit `nowIso` so output
 * is deterministic (no Date.now → no hydration mismatch with mock data).
 */
export function formatRelativeTime(iso: string, nowIso: string): string {
  const diffMs = new Date(nowIso).getTime() - new Date(iso).getTime();
  const sec = Math.round(diffMs / 1000);
  if (sec < 60) return "همین حالا";
  const min = Math.round(sec / 60);
  if (min < 60) return `${toPersianDigits(min)} دقیقه پیش`;
  const hr = Math.round(min / 60);
  if (hr < 24) return `${toPersianDigits(hr)} ساعت پیش`;
  const day = Math.round(hr / 24);
  if (day < 7) return `${toPersianDigits(day)} روز پیش`;
  return formatDateFa(iso);
}

/** Seconds remaining until `expiresIso`, floored at 0. Pure. */
export function secondsUntil(expiresIso: string, nowIso: string): number {
  return Math.max(
    0,
    Math.floor(
      (new Date(expiresIso).getTime() - new Date(nowIso).getTime()) / 1000,
    ),
  );
}

/** Format a countdown «۰۰:۴۵» (mm:ss) in Persian digits. */
export function formatCountdown(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return toPersianDigits(`${pad(m)}:${pad(s)}`);
}
