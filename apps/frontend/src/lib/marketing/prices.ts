import { mockPriceQuote } from "@/lib/mock/price";
import { toPersianDigits } from "@/lib/format";

/**
 * MOCK / illustrative pricing for the PUBLIC marketing site only (calculator +
 * price-preview card). Gold mirrors the app's mock quote
 * (src/lib/mock/price.ts); silver has no app feed yet, so it uses a clearly
 * illustrative static value. These are NOT live prices — every surface that
 * uses them must show the disclaimer that the final price is set inside the web
 * app at order time.
 */

export type Metal = "gold" | "silver";

/** Toman per gram (display unit). Rial → Toman is a /10 display transform. */
export const MOCK_PRICE_PER_GRAM_TOMAN: Record<Metal, number> = {
  // From the app mock BUY quote (Rial → Toman): 34,250,000 ﷼ → 3,425,000 تومان.
  gold: Math.round(mockPriceQuote.buyPerGramRial / 10),
  // Illustrative silver buy price (no live feed on the public site).
  silver: 62_000,
};

/** Buy/sell pair for the price-preview card (sell is the lower side). */
export const MOCK_PRICE_PAIR_TOMAN: Record<Metal, { buy: number; sell: number }> = {
  gold: {
    buy: Math.round(mockPriceQuote.buyPerGramRial / 10),
    sell: Math.round(mockPriceQuote.sellPerGramRial / 10),
  },
  silver: { buy: 62_000, sell: 61_300 },
};

export const METAL_LABEL: Record<Metal, string> = {
  gold: "طلای ۱۸ عیار",
  silver: "نقره سرمایه‌ای",
};

/** Lowest entry amount we advertise (illustrative), in Toman. */
export const MIN_ORDER_TOMAN = 50_000;

/**
 * Estimate metal weight (grams) buyable for a Toman amount, using the mock
 * price. Display-only estimate; returns 0 for non-positive input.
 */
export function estimateGrams(amountToman: number, metal: Metal): number {
  const price = MOCK_PRICE_PER_GRAM_TOMAN[metal];
  if (!price || amountToman <= 0) return 0;
  return amountToman / price;
}

/** Group an integer string in threes with the Persian thousands separator «٬». */
function groupFa(intStr: string): string {
  return intStr.replace(/\B(?=(\d{3})+(?!\d))/g, "٬");
}

/**
 * Format a gram weight for display: < 1 g shown in میلی‌گرم, otherwise گرم with
 * up to 3 decimals (Persian digits + Persian decimal separator «٫»). Mirrors the
 * app's asset formatting rules without needing base-unit conversion.
 */
export function formatWeight(grams: number): { value: string; unit: "گرم" | "میلی‌گرم" } {
  if (grams <= 0) return { value: "۰", unit: "گرم" };
  if (grams < 1) {
    const mg = Math.round(grams * 1000);
    return { value: toPersianDigits(groupFa(String(mg))), unit: "میلی‌گرم" };
  }
  const fixed = grams.toFixed(3).replace(/\.?0+$/, "");
  const [intPart, decPart] = fixed.split(".");
  const grouped = groupFa(intPart ?? "0");
  const out = decPart ? `${grouped}٫${decPart}` : grouped;
  return { value: toPersianDigits(out), unit: "گرم" };
}

/** Format a Toman integer with Persian digits + grouping «٬». */
export function formatToman(amount: number): string {
  return toPersianDigits(groupFa(String(Math.round(amount))));
}
