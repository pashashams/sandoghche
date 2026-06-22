import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Badge";
import { Money } from "@/components/ui/Money";
import { Hideable } from "@/components/layout/BalanceVisibility";
import type { RialAmount } from "@/lib/types";

/**
 * Hero card (docs 004 §A.1, Card 1): total portfolio value = Rial wallet +
 * estimated gold value. Gold value is approximate until settlement (I-10), so
 * the total carries a «تقریبی» chip. The number is hide-able for privacy.
 */
export function PortfolioCard({
  portfolioRial,
  walletRial,
  goldValueRial,
}: {
  portfolioRial: RialAmount;
  walletRial: RialAmount;
  goldValueRial: RialAmount;
}) {
  return (
    <Card asset className="pt-5">
      <div className="flex items-center justify-between">
        <h2 className="text-caption font-medium text-ink-muted">ارزش کل دارایی شما</h2>
        <Chip tone="gold">تقریبی</Chip>
      </div>

      <div className="mt-2">
        <Hideable>
          <Money rial={portfolioRial} size="xl" />
        </Hideable>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-3">
        <div>
          <p className="text-caption text-ink-muted">کیف پول ریالی</p>
          <Hideable className="mt-0.5">
            <Money rial={walletRial} size="md" />
          </Hideable>
        </div>
        <div className="border-r border-border pr-3">
          <p className="text-caption text-ink-muted">ارزش طلا (تقریبی)</p>
          <Hideable className="mt-0.5">
            <Money rial={goldValueRial} size="md" />
          </Hideable>
        </div>
      </div>
    </Card>
  );
}
