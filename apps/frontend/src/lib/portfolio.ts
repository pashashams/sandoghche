import type { AssetBalance, PriceQuote, RialAmount } from "@/lib/types";

/**
 * Estimated Rial value of an asset balance at the live SELL price (docs 004 A.2).
 * FLOOR — presentation only; this is approximate until final settlement (I-10).
 *   value = FLOOR(base × pricePerGram / gramScale)
 */
export function estimatedAssetValueRial(
  balance: AssetBalance,
  sellPerGramRial: RialAmount,
  gramScale: number,
): RialAmount {
  return Math.floor((balance.derivedBase * sellPerGramRial) / gramScale);
}

/** Total portfolio = derived Rial wallet + estimated gold value (docs 004 A.2). */
export function portfolioValueRial(
  derivedRial: RialAmount,
  balance: AssetBalance,
  price: PriceQuote,
  gramScale: number,
): RialAmount {
  return (
    derivedRial +
    estimatedAssetValueRial(balance, price.sellPerGramRial, gramScale)
  );
}
