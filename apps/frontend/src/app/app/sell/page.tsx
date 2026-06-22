import { SubHeader } from "@/components/layout/Headers";
import { TradeFlow } from "@/components/trade/TradeFlow";
import { mockAsset, mockAssetBalance, mockPriceQuote, mockWallet } from "@/lib/mock";

/** Sell flow (docs 002 §7 `/app/sell`). Mock preview→confirm; no real settlement. */
export default function SellPage() {
  return (
    <div>
      <SubHeader title="فروش طلا" subtitle={mockAsset.nameFa} />
      <TradeFlow
        mode="sell"
        asset={mockAsset}
        price={mockPriceQuote}
        spendableRial={mockWallet.spendableRial}
        spendableGoldBase={mockAssetBalance.spendableBase}
      />
    </div>
  );
}
