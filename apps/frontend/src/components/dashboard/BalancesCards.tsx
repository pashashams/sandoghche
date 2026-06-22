import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { AssetAmount, Money } from "@/components/ui/Money";
import { Hideable } from "@/components/layout/BalanceVisibility";
import { IconChevronLeft } from "@/components/ui/icons";
import type { AssetBalance, AssetProduct, RialAmount, WalletSummary } from "@/lib/types";

function CardLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-0.5 text-caption font-medium text-gold-700"
      aria-label={label}
    >
      جزئیات
      <IconChevronLeft size={16} />
    </Link>
  );
}

/** Rial wallet (docs 004 §A.2, Card 3): derived balance + spendable (I-16). */
export function RialWalletCard({ wallet }: { wallet: WalletSummary }) {
  const reserved = wallet.derivedRial - wallet.spendableRial;
  return (
    <Card>
      <div className="flex items-center justify-between">
        <h2 className="text-caption font-medium text-ink-muted">کیف پول ریالی</h2>
        <CardLink href="/app/wallet" label="جزئیات کیف پول" />
      </div>
      <Hideable className="mt-2">
        <Money rial={wallet.derivedRial} size="lg" />
      </Hideable>
      <div className="mt-3 flex items-center justify-between border-t border-border pt-2.5">
        <span className="text-caption text-ink-muted">قابل‌خرج</span>
        <Hideable>
          <Money rial={wallet.spendableRial} size="sm" tone={reserved > 0 ? "default" : "muted"} />
        </Hideable>
      </div>
      {reserved > 0 && (
        <p className="mt-1 text-[0.7rem] text-ink-faint">
          <Hideable>
            <Money rial={reserved} size="sm" unit="toman" />
          </Hideable>{" "}
          در سفارش‌های در جریان و برداشت رزرو شده است.
        </p>
      )}
    </Card>
  );
}

/** Gold balance (docs 004 §A.2, Card 4): GOLD18 g/mg + estimated Rial value. */
export function GoldBalanceCard({
  asset,
  balance,
  estimatedValueRial,
}: {
  asset: AssetProduct;
  balance: AssetBalance;
  estimatedValueRial: RialAmount;
}) {
  return (
    <Card asset>
      <div className="flex items-center justify-between">
        <h2 className="text-caption font-medium text-ink-muted">{asset.nameFa}</h2>
        <CardLink href="/app/assets" label="جزئیات طلا" />
      </div>
      <Hideable className="mt-2">
        <AssetAmount base={balance.derivedBase} gramScale={asset.gramUnitScale} size="lg" />
      </Hideable>
      <div className="mt-3 flex items-center justify-between border-t border-border pt-2.5">
        <span className="text-caption text-ink-muted">ارزش تقریبی</span>
        <Hideable>
          <Money rial={estimatedValueRial} size="sm" tone="muted" />
        </Hideable>
      </div>
    </Card>
  );
}
