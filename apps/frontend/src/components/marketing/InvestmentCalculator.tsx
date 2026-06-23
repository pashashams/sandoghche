"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { Section, SectionHeading } from "./Section";
import { Cta } from "./Cta";
import { AmountInput } from "@/components/ui/Input";
import { IconAlert } from "@/components/ui/icons";
import {
  estimateGrams,
  formatWeight,
  formatToman,
  MOCK_PRICE_PER_GRAM_TOMAN,
  METAL_LABEL,
  MIN_ORDER_TOMAN,
  type Metal,
} from "@/lib/marketing/prices";
import { DISCLAIMERS } from "@/lib/marketing/content";
import { appEntry } from "@/lib/marketing/routes";

const CHIPS = [
  { label: "۵۰۰٬۰۰۰", value: "500000" },
  { label: "۱٬۰۰۰٬۰۰۰", value: "1000000" },
  { label: "۵٬۰۰۰٬۰۰۰", value: "5000000" },
  { label: "۱۰٬۰۰۰٬۰۰۰", value: "10000000" },
];

export function InvestmentCalculator() {
  const [metal, setMetal] = useState<Metal>("gold");
  const [amount, setAmount] = useState("1000000");

  const amountNum = Number(amount || "0");
  const grams = estimateGrams(amountNum, metal);
  const weight = formatWeight(grams);
  const hasResult = amountNum >= MIN_ORDER_TOMAN;

  return (
    <Section id="calculator" tone="sunken" ariaLabel="محاسبهٔ سرمایه‌گذاری">
      <SectionHeading
        eyebrow="محاسبهٔ سریع"
        title="ببینید با مبلغ شما چقدر طلا یا نقره به‌دست می‌آید"
        lead="یک تخمین سریع برای آشنایی؛ خرید واقعی با قیمت لحظه‌ای در وب‌اپ انجام می‌شود."
      />

      <div className="mt-10 grid items-stretch gap-6 lg:grid-cols-2">
        {/* Inputs */}
        <div className="rounded-lg border border-border bg-surface p-6 shadow-[var(--shadow-xs)]">
          {/* Metal segmented control */}
          <div
            role="group"
            aria-label="انتخاب فلز"
            className="flex gap-1 rounded-md bg-surface-sunken p-1"
          >
            {(["gold", "silver"] as const).map((m) => {
              const active = metal === m;
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMetal(m)}
                  aria-pressed={active}
                  className={cn(
                    "flex flex-1 items-center justify-center gap-2 rounded-[0.4rem] py-2 text-body font-semibold transition-colors",
                    active ? "bg-surface text-ink shadow-[var(--shadow-xs)]" : "text-ink-muted hover:text-ink",
                  )}
                >
                  <span
                    aria-hidden
                    className={cn(
                      "size-2.5 rounded-full",
                      m === "gold" ? "bg-gold-500" : "bg-silver",
                    )}
                  />
                  {METAL_LABEL[m]}
                </button>
              );
            })}
          </div>

          <div className="mt-5">
            <AmountInput
              label="مبلغ سرمایه‌گذاری (تومان)"
              value={amount}
              onValueChange={setAmount}
              chips={CHIPS}
              min={MIN_ORDER_TOMAN}
            />
          </div>

          <p className="mt-4 text-caption text-ink-muted">
            قیمت نمونهٔ هر گرم {METAL_LABEL[metal]}:{" "}
            <bdi className="nums font-semibold text-ink" dir="ltr">
              {formatToman(MOCK_PRICE_PER_GRAM_TOMAN[metal])}
            </bdi>{" "}
            تومان
          </p>
        </div>

        {/* Result */}
        <div className="relative flex flex-col justify-between overflow-hidden rounded-lg border border-border bg-surface p-6 shadow-[var(--shadow-xs)]">
          <span
            aria-hidden
            className={cn(
              "absolute inset-x-0 top-0 h-[3px]",
              metal === "gold" ? "asset-rule" : "silver-rule",
            )}
          />
          <div>
            <p className="text-caption text-ink-muted">تخمین دارایی شما</p>
            <p className="mt-3 text-ink" aria-live="polite">
              <span className="text-body text-ink-muted">تقریباً </span>
              <bdi className="nums text-numeric-xl font-extrabold" dir="ltr">
                {hasResult ? weight.value : "—"}
              </bdi>{" "}
              <span className="text-h2 font-bold">{hasResult ? weight.unit : ""}</span>
              <span className="mt-1 block text-body text-ink-muted">{METAL_LABEL[metal]}</span>
            </p>
            {!hasResult && (
              <p className="mt-3 text-caption text-warn">
                برای تخمین، مبلغی از{" "}
                <bdi className="nums" dir="ltr">
                  {formatToman(MIN_ORDER_TOMAN)}
                </bdi>{" "}
                تومان به بالا وارد کنید.
              </p>
            )}
          </div>

          <div className="mt-6">
            <div className="flex items-start gap-2 rounded-md bg-surface-sunken px-3 py-2.5">
              <IconAlert size={16} className="mt-0.5 shrink-0 text-ink-faint" />
              <p className="text-[0.72rem] leading-5 text-ink-muted">{DISCLAIMERS.calculator}</p>
            </div>
            <Cta
              href={appEntry("marketing_home_calculator")}
              variant="gold"
              size="lg"
              fullWidth
              className="mt-3"
            >
              ادامه در وب‌اپ
            </Cta>
          </div>
        </div>
      </div>
    </Section>
  );
}
