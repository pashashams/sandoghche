"use client";

import { useEffect, useRef, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button, LinkButton } from "@/components/ui/Button";
import { AmountInput } from "@/components/ui/Input";
import { DataRow, Divider, TrustNote } from "@/components/ui/Layout";
import { AssetAmount, Money } from "@/components/ui/Money";
import { IconBadge, IconClock, IconShield, IconWallet } from "@/components/ui/icons";
import { useSession } from "@/components/session/SessionProvider";
import { cn } from "@/lib/cn";
import { formatCountdown, formatTimeFa } from "@/lib/format";
import { createBuyQuote } from "@/lib/app/api";
import { GRAM_IN_BASE, type PriceQuote, type Quote } from "@/lib/types";

const TOMAN_TO_RIAL = 10;
const BUY_CHIPS = [
  { label: "۵٬۰۰۰٬۰۰۰", value: "5000000" },
  { label: "۱۰٬۰۰۰٬۰۰۰", value: "10000000" },
  { label: "۲۰٬۰۰۰٬۰۰۰", value: "20000000" },
];

/**
 * Buy flow (docs 002 §7 `/app/buy`) — Phase 6A quote preview. The customer enters
 * a Toman amount and requests a backend-locked pre-invoice («پیش‌فاکتور»): a real,
 * deterministic quote with price, fee, locked gold quantity and an honest expiry.
 *
 * Nothing here places an order or moves money — that is a later phase. The locked
 * quote's primary action is deliberately disabled and labelled as such; KYC/wallet
 * readiness is surfaced honestly with the right next step.
 */
export function BuyView({ price }: { price: PriceQuote }) {
  const session = useSession();
  const [amount, setAmount] = useState("");
  const [quote, setQuote] = useState<Quote | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const grossRial = (Number(amount || "0") || 0) * TOMAN_TO_RIAL;
  const estGoldBase =
    price.buyPerGramRial > 0
      ? Math.floor((grossRial * GRAM_IN_BASE) / price.buyPerGramRial)
      : 0;
  const canRequest = grossRial > 0 && !submitting;

  async function requestQuote() {
    if (grossRial <= 0) return;
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const q = await createBuyQuote({ requestedKind: "FIAT", amount: grossRial });
      setQuote(q);
    } catch (err) {
      setQuote(null);
      setErrorMsg(err instanceof Error ? err.message : "دریافت پیش‌فاکتور ناموفق بود.");
    } finally {
      setSubmitting(false);
    }
  }

  const needsKyc = session.kyc_status !== "VERIFIED";

  return (
    <div className="space-y-4 px-4 py-4">
      {/* Entry: amount + live display price */}
      <Card asset>
        <AmountInput
          label="مبلغ خرید"
          value={amount}
          onValueChange={(next) => {
            setAmount(next);
            if (quote) setQuote(null); // a new amount invalidates the old pre-invoice
            if (errorMsg) setErrorMsg(null);
          }}
          chips={BUY_CHIPS}
          unit="تومان"
        />

        <Divider className="my-3" />

        <DataRow
          label="قیمت لحظه‌ای هر گرم"
          value={<Money rial={price.buyPerGramRial} size="sm" />}
        />
        <DataRow
          label="طلای تخمینی"
          value={<AssetAmount base={estGoldBase} gramScale={GRAM_IN_BASE} size="md" />}
        />
        {price.asOf && (
          <p className="mt-1 text-caption text-ink-faint">
            به‌روزرسانی قیمت نمایشی: <span className="nums">{formatTimeFa(price.asOf)}</span>
          </p>
        )}
      </Card>

      <Button
        variant="gold"
        size="lg"
        fullWidth
        loading={submitting}
        disabled={!canRequest}
        onClick={requestQuote}
      >
        دریافت پیش‌فاکتور
      </Button>

      {errorMsg && (
        <p role="alert" className="text-caption text-debit">
          {errorMsg}
        </p>
      )}

      {needsKyc && !quote && (
        <TrustNote>
          مشاهده‌ی پیش‌فاکتور آزاد است؛ اما ثبت سفارش پس از تکمیل احراز هویت ممکن می‌شود.
        </TrustNote>
      )}

      {quote && <QuotePreview quote={quote} onReQuote={requestQuote} reQuoting={submitting} />}

      {!quote && (
        <TrustNote>
          قیمت پس از دریافت پیش‌فاکتور برای چند ثانیه قفل می‌شود. کارمزد همیشه جدا و شفاف نمایش داده می‌شود.
        </TrustNote>
      )}
    </div>
  );
}

/** The signature element: a locked pre-invoice with an honest live countdown. */
function QuotePreview({
  quote,
  onReQuote,
  reQuoting,
}: {
  quote: Quote;
  onReQuote: () => void;
  reQuoting: boolean;
}) {
  const [remaining, setRemaining] = useState(quote.expiresInSeconds);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    setRemaining(quote.expiresInSeconds);
    intervalRef.current = window.setInterval(() => {
      setRemaining((r) => (r <= 0 ? 0 : r - 1));
    }, 1000);
    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
    };
  }, [quote]);

  const expired = remaining <= 0;
  const low = !expired && remaining <= 10;

  return (
    <Card asset>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-h2 font-semibold text-ink">پیش‌فاکتور خرید طلا</h2>
        <span className="nums text-caption text-ink-faint" dir="ltr">
          {quote.quoteId}
        </span>
      </div>

      {/* Countdown — the honest, central signal of this screen. */}
      <div
        className={cn(
          "mb-3 flex items-center justify-between gap-2 rounded-md px-3 py-2.5 text-caption",
          expired
            ? "bg-neutral-bg text-ink-muted"
            : low
              ? "bg-warn-bg text-warn"
              : "bg-info-bg text-info",
        )}
        aria-live="polite"
      >
        <span className="flex items-center gap-1.5">
          <IconClock size={15} />
          {expired ? "قیمت این پیش‌فاکتور منقضی شد" : "اعتبار قیمت قفل‌شده"}
        </span>
        <span className="nums font-semibold" dir="ltr">
          {expired ? "۰۰:۰۰" : formatCountdown(remaining)}
        </span>
      </div>

      <div className="rounded-md bg-surface-sunken px-3">
        <DataRow label="قیمت قفل‌شده (هر گرم)" value={<Money rial={quote.pricePerGramRial} size="sm" />} />
        <Divider />
        <DataRow
          label="مقدار طلا"
          value={<AssetAmount base={quote.assetBase} gramScale={quote.baseUnitScale} size="sm" />}
        />
        <Divider />
        <DataRow label="مبلغ ناخالص" value={<Money rial={quote.grossFiatRial} size="sm" />} />
        <Divider />
        <DataRow label="کارمزد" value={<Money rial={quote.feeRial} size="sm" tone="muted" />} />
        <Divider />
        <DataRow label="مبلغ پرداختی" value={<Money rial={quote.grossFiatRial} size="md" />} emphasis />
      </div>

      <div className="mt-4">
        <QuoteCta quote={quote} expired={expired} onReQuote={onReQuote} reQuoting={reQuoting} />
      </div>

      <p className="mt-3 text-caption text-ink-muted">
        این پیش‌فاکتور فقط برآورد قطعی قیمت است و سفارشی ثبت نمی‌کند؛ هیچ مبلغی از کیف پول شما کسر نمی‌شود.
      </p>
    </Card>
  );
}

/**
 * Readiness-aware action. Order placement is deferred to a later phase, so the
 * "place order" action is honestly disabled — except where a real, useful next
 * step exists (re-quote when expired, complete KYC, or top up the wallet).
 */
function QuoteCta({
  quote,
  expired,
  onReQuote,
  reQuoting,
}: {
  quote: Quote;
  expired: boolean;
  onReQuote: () => void;
  reQuoting: boolean;
}) {
  if (expired) {
    return (
      <Button variant="gold" size="lg" fullWidth loading={reQuoting} onClick={onReQuote}>
        دریافت قیمت جدید
      </Button>
    );
  }

  if (quote.kycRequired) {
    return (
      <div className="space-y-2">
        <LinkButton href="/app/kyc" variant="gold" size="lg" fullWidth leftIcon={<IconBadge size={18} />}>
          تکمیل احراز هویت
        </LinkButton>
        <p className="text-caption text-ink-muted">برای ثبت سفارش، ابتدا احراز هویت را کامل کنید.</p>
      </div>
    );
  }

  if (!quote.walletSufficient) {
    return (
      <div className="space-y-2">
        <LinkButton href="/app/wallet" variant="gold" size="lg" fullWidth leftIcon={<IconWallet size={18} />}>
          شارژ کیف پول
        </LinkButton>
        <p className="text-caption text-ink-muted">
          موجودی قابل‌خرج شما برای این مبلغ کافی نیست؛ کیف پول را شارژ کنید.
        </p>
      </div>
    );
  }

  // Ready, but ordering is a later phase — be honest, not misleading.
  return (
    <div className="space-y-2">
      <Button variant="gold" size="lg" fullWidth disabled leftIcon={<IconShield size={18} />}>
        ثبت سفارش (به‌زودی)
      </Button>
      <p className="text-caption text-ink-muted">ثبت سفارش و پرداخت در فاز بعدی فعال می‌شود.</p>
    </div>
  );
}
