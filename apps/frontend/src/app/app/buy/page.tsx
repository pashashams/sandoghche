import { SubHeader } from "@/components/layout/Headers";
import { TradeFlow } from "@/components/trade/TradeFlow";
import { mockAsset, mockAssetBalance, mockPriceQuote, mockWallet } from "@/lib/mock";

/** Buy flow (docs 002 §7 `/app/buy`). Mock preview→confirm; no real settlement. */
export default function BuyPage() {
  return (
    <div>
      <SubHeader title="خرید طلا" subtitle={mockAsset.nameFa} />
      <TradeFlow
        mode="buy"
        asset={mockAsset}
        price={mockPriceQuote}
        spendableRial={mockWallet.spendableRial}
        spendableGoldBase={mockAssetBalance.spendableBase}
      />
    </div>
  );
}
