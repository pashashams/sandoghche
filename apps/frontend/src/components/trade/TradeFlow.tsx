"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { AmountInput, Input } from "@/components/ui/Input";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { DataRow, Divider, TrustNote } from "@/components/ui/Layout";
import { AssetAmount, Money } from "@/components/ui/Money";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/cn";
import { formatCountdown, toLatinDigits, toPersianDigits } from "@/lib/format";
import { GRAM_IN_BASE, type AssetProduct, type PriceQuote } from "@/lib/types";

const FEE_RATE = 0.005; // presentation-only preview fee; real fee comes from Fee Rule
const PRICE_LOCK_TTL = 60; // seconds (mock)

/**
 * Buy/Sell flow (docs 002 §7, docs 004 §E). Two steps: enter amount → confirm a
 * frozen price under a live countdown. ALL math here is a client-side PREVIEW;
 * P7 will replace it with the BFF preview→confirm pattern under a server mutex.
 * Nothing is executed — confirm only shows a mock success toast.
 */
export function TradeFlow({
  mode,
  asset,
  price,
  spendableRial,
  spendableGoldBase,
}: {
  mode: "buy" | "sell";
  asset: AssetProduct;
  price: PriceQuote;
  spendableRial: number;
  spendableGoldBase: number;
}) {
  const router = useRouter();
  const toast = useToast();
  const isBuy = mode === "buy";
  const pricePerGram = isBuy ? price.buyPerGramRial : price.sellPerGramRial;

  // Buy: amount is Toman (string). Sell: amount is grams (string, may be decimal).
  const [amount, setAmount] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);

  const preview = useMemo(() => {
    if (isBuy) {
      const grossRial = (Number(amount || "0") || 0) * 10;
      const feeRial = Math.floor(grossRial * FEE_RATE);
      const netRial = Math.max(0, grossRial - feeRial);
      const qtyBase = Math.floor((netRial * GRAM_IN_BASE) / pricePerGram);
      return { grossRial, feeRial, netRial, qtyBase };
    }
    const grams = Number(toLatinDigits(amount || "0").replace(/[^0-9.]/g, "")) || 0;
    const qtyBase = Math.round(grams * GRAM_IN_BASE);
    const grossRial = Math.floor((qtyBase * pricePerGram) / GRAM_IN_BASE);
    const feeRial = Math.floor(grossRial * FEE_RATE);
    const netRial = Math.max(0, grossRial - feeRial);
    return { grossRial, feeRial, netRial, qtyBase };
  }, [amount, isBuy, pricePerGram]);

  const overBudget = isBuy && preview.grossRial > spendableRial;
  const overAsset = !isBuy && preview.qtyBase > spendableGoldBase;
  const valid = preview.qtyBase > 0 && !overBudget && !overAsset;

  const buyChips = [
    { label: "۵٬۰۰۰٬۰۰۰", value: "5000000" },
    { label: "۱۰٬۰۰۰٬۰۰۰", value: "10000000" },
    { label: "۲۰٬۰۰۰٬۰۰۰", value: "20000000" },
  ];

  const sellAllGrams = (spendableGoldBase / GRAM_IN_BASE).toString();

  return (
    <div className="space-y-4 px-4 py-4">
      <Card asset={isBuy}>
        {isBuy ? (
          <AmountInput
            label="مبلغ خرید"
            value={amount}
            onValueChange={setAmount}
            chips={buyChips}
            unit="تومان"
            error={overBudget ? "موجودی قابل‌خرج کافی نیست." : undefined}
          />
        ) : (
          <div className="space-y-2">
            <Input
              label="مقدار فروش (گرم)"
              inputMode="decimal"
              dir="ltr"
              className="nums text-left"
              value={amount}
              onChange={(e) =>
                setAmount(toLatinDigits(e.target.value).replace(/[^0-9.]/g, ""))
              }
              placeholder="۰٫۰۰۰"
              error={overAsset ? "موجودی طلای کافی ندارید." : undefined}
            />
            <button
              type="button"
              onClick={() => setAmount(sellAllGrams)}
              className="rounded-full border border-border-strong bg-surface px-3 py-1.5 text-caption text-ink hover:bg-surface-sunken"
            >
              فروش همه ({toPersianDigits(sellAllGrams)} گرم)
            </button>
          </div>
        )}

        <Divider className="my-3" />

        <DataRow
          label={isBuy ? "طلای تخمینی" : "دریافتی تخمینی"}
          value={
            isBuy ? (
              <AssetAmount base={preview.qtyBase} gramScale={asset.gramUnitScale} size="md" />
            ) : (
              <Money rial={preview.netRial} size="md" />
            )
          }
        />
        <DataRow
          label="کارمزد تقریبی"
          value={<Money rial={preview.feeRial} size="sm" tone="muted" />}
        />
      </Card>

      <Button
        variant={isBuy ? "gold" : "solid"}
        size="lg"
        fullWidth
        disabled={!valid}
        onClick={() => setConfirmOpen(true)}
      >
        دریافت قیمت و ادامه
      </Button>

      <TrustNote>
        قیمت در گام بعد قفل می‌شود و تا چند ثانیه معتبر است. کارمزد همیشه جدا و شفاف نمایش داده می‌شود.
      </TrustNote>

      <ConfirmSheet
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        isBuy={isBuy}
        asset={asset}
        pricePerGram={pricePerGram}
        qtyBase={preview.qtyBase}
        grossRial={preview.grossRial}
        feeRial={preview.feeRial}
        netRial={preview.netRial}
        onConfirm={() => {
          setConfirmOpen(false);
          toast.show(
            isBuy ? "سفارش خرید ثبت شد (نمونه)" : "سفارش فروش ثبت شد (نمونه)",
            "success",
          );
          router.push("/app/orders");
        }}
      />
    </div>
  );
}

function ConfirmSheet({
  open,
  onClose,
  isBuy,
  asset,
  pricePerGram,
  qtyBase,
  grossRial,
  feeRial,
  netRial,
  onConfirm,
}: {
  open: boolean;
  onClose: () => void;
  isBuy: boolean;
  asset: AssetProduct;
  pricePerGram: number;
  qtyBase: number;
  grossRial: number;
  feeRial: number;
  netRial: number;
  onConfirm: () => void;
}) {
  const [remaining, setRemaining] = useState(PRICE_LOCK_TTL);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (!open) return;
    setRemaining(PRICE_LOCK_TTL);
    intervalRef.current = window.setInterval(() => {
      setRemaining((r) => (r <= 0 ? 0 : r - 1));
    }, 1000);
    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
    };
  }, [open]);

  const expired = remaining <= 0;
  const low = !expired && remaining <= 10;

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={isBuy ? "تأیید خرید طلا" : "تأیید فروش طلا"}
      footer={
        expired ? (
          <Button
            variant="outline"
            size="lg"
            fullWidth
            onClick={() => setRemaining(PRICE_LOCK_TTL)}
          >
            استعلام مجدد قیمت
          </Button>
        ) : (
          <Button
            variant={isBuy ? "gold" : "solid"}
            size="lg"
            fullWidth
            onClick={onConfirm}
          >
            {isBuy ? "تأیید و خرید" : "تأیید و فروش"}
          </Button>
        )
      }
    >
      <div
        className={cn(
          "mb-3 flex items-center justify-between rounded-md px-3 py-2.5 text-caption",
          expired ? "bg-neutral-bg text-ink-muted" : low ? "bg-warn-bg text-warn" : "bg-info-bg text-info",
        )}
        aria-live="polite"
      >
        <span>{expired ? "قیمت منقضی شد" : "زمان معتبر بودن قیمت"}</span>
        <span className="nums font-semibold" dir="ltr">
          {expired ? "۰۰:۰۰" : formatCountdown(remaining)}
        </span>
      </div>

      <div className="rounded-md bg-surface-sunken px-3">
        <DataRow label="قیمت قفل‌شده (هر گرم)" value={<Money rial={pricePerGram} size="sm" />} />
        <Divider />
        <DataRow
          label="مقدار طلا"
          value={<AssetAmount base={qtyBase} gramScale={asset.gramUnitScale} size="sm" />}
        />
        <Divider />
        <DataRow label="مبلغ ناخالص" value={<Money rial={grossRial} size="sm" />} />
        <Divider />
        <DataRow label="کارمزد" value={<Money rial={feeRial} size="sm" tone="muted" />} />
        <Divider />
        <DataRow
          label={isBuy ? "مبلغ پرداختی" : "مبلغ دریافتی"}
          value={<Money rial={isBuy ? grossRial : netRial} size="md" />}
          emphasis
        />
      </div>

      <p className="mt-3 text-caption text-ink-muted">
        با تأیید، قیمت بالا برای این سفارش قطعی می‌شود. این یک نمونه است و معامله‌ی واقعی انجام نمی‌شود.
      </p>
    </BottomSheet>
  );
}
