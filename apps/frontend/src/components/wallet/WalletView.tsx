"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Badge";
import { AmountInput } from "@/components/ui/Input";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Money } from "@/components/ui/Money";
import { SectionTitle, TrustNote } from "@/components/ui/Layout";
import { EmptyState } from "@/components/ui/States";
import { RialWalletCard } from "@/components/dashboard/BalancesCards";
import { useToast } from "@/components/ui/Toast";
import { IconArrowDown, IconArrowUp, IconWallet } from "@/components/ui/icons";
import { formatDateFa } from "@/lib/format";
import {
  paymentStatusFa,
  paymentStatusTone,
  withdrawalStatusFa,
  withdrawalStatusTone,
} from "@/lib/labels";
import type {
  PaymentGatewayTransaction,
  WalletSummary,
  WithdrawalRequest,
} from "@/lib/types";

export function WalletView({
  wallet,
  deposits,
  withdrawals,
}: {
  wallet: WalletSummary;
  deposits: PaymentGatewayTransaction[];
  withdrawals: WithdrawalRequest[];
}) {
  const toast = useToast();
  const [sheet, setSheet] = useState<null | "deposit" | "withdraw">(null);
  const [amount, setAmount] = useState("");

  const close = () => {
    setSheet(null);
    setAmount("");
  };

  const submit = () => {
    const isDeposit = sheet === "deposit";
    close();
    toast.show(
      isDeposit ? "درخواست واریز ثبت شد (نمونه)" : "درخواست برداشت ثبت شد (نمونه)",
      "success",
    );
  };

  const withdrawMaxToman = Math.floor(wallet.spendableRial / 10);
  const isUnfunded = wallet.derivedRial === 0;

  return (
    <div className="space-y-4 px-4 py-4">
      <RialWalletCard wallet={wallet} />

      {isUnfunded && (
        <Card className="flex flex-col items-center gap-3 border-dashed border-border-strong bg-surface-sunken px-5 py-6 text-center">
          <span className="text-gold-600">
            <IconWallet size={28} />
          </span>
          <div>
            <p className="text-body font-semibold text-ink">کیف پول شما خالی است</p>
            <p className="mt-1 text-caption text-ink-muted">
              برای شروع خرید، ابتدا کیف پول را شارژ کنید.
            </p>
          </div>
          <Button
            variant="gold"
            size="md"
            leftIcon={<IconArrowDown size={18} />}
            onClick={() => setSheet("deposit")}
          >
            شارژ کیف پول
          </Button>
        </Card>
      )}

      <div className="grid grid-cols-2 gap-3">
        <Button variant="gold" size="lg" leftIcon={<IconArrowDown size={20} />} onClick={() => setSheet("deposit")}>
          شارژ
        </Button>
        <Button variant="outline" size="lg" leftIcon={<IconArrowUp size={20} />} onClick={() => setSheet("withdraw")}>
          برداشت
        </Button>
      </div>

      <section>
        <SectionTitle className="mb-2">واریزهای اخیر</SectionTitle>
        {deposits.length === 0 ? (
          <EmptyState
            icon={<IconArrowDown size={26} />}
            title="هنوز واریزی ندارید"
            description="با شارژ کیف پول، اولین واریز شما اینجا ثبت می‌شود."
          />
        ) : (
          <Card padded={false}>
            <ul className="divide-y divide-border">
              {deposits.map((d) => (
                <li key={d.name} className="flex items-center justify-between gap-2 px-4 py-3">
                  <div className="min-w-0">
                    <Money rial={d.amountRial} size="sm" />
                    <p className="text-[0.7rem] text-ink-faint">
                      {d.gateway} · {formatDateFa(d.createdAt)}
                    </p>
                  </div>
                  <Chip tone={paymentStatusTone[d.status]}>{paymentStatusFa[d.status]}</Chip>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </section>

      <section>
        <SectionTitle className="mb-2">برداشت‌ها</SectionTitle>
        {withdrawals.length === 0 ? (
          <EmptyState
            icon={<IconArrowUp size={26} />}
            title="هنوز برداشتی ندارید"
            description="پس از شارژ کیف پول می‌توانید به حساب بانکی تأییدشده برداشت کنید."
          />
        ) : (
          <Card padded={false}>
            <ul className="divide-y divide-border">
              {withdrawals.map((w) => (
                <li key={w.name} className="flex items-center justify-between gap-2 px-4 py-3">
                  <div className="min-w-0">
                    <Money rial={w.amountRial} size="sm" />
                    <p className="nums text-[0.7rem] text-ink-faint" dir="rtl">
                      {w.bankMasked} · {formatDateFa(w.createdAt)}
                    </p>
                  </div>
                  <Chip tone={withdrawalStatusTone[w.status]}>{withdrawalStatusFa[w.status]}</Chip>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </section>

      <TrustNote>برداشت‌ها پس از بررسی و تأیید انجام می‌شوند و مبلغ آن‌ها تا تسویه رزرو می‌ماند.</TrustNote>

      <BottomSheet
        open={sheet !== null}
        onClose={close}
        title={sheet === "withdraw" ? "برداشت ریال" : "شارژ کیف پول"}
        footer={
          <Button variant="gold" size="lg" fullWidth disabled={amount === ""} onClick={submit}>
            {sheet === "withdraw" ? "ثبت درخواست برداشت" : "ادامه‌ی پرداخت"}
          </Button>
        }
      >
        <AmountInput
          label="مبلغ (تومان)"
          value={amount}
          onValueChange={setAmount}
          unit="تومان"
          chips={[
            { label: "۵٬۰۰۰٬۰۰۰", value: "5000000" },
            { label: "۱۰٬۰۰۰٬۰۰۰", value: "10000000" },
          ]}
          max={sheet === "withdraw" ? withdrawMaxToman : undefined}
          min={50000}
        />
        <p className="mt-3 text-caption text-ink-muted">
          {sheet === "withdraw"
            ? "برداشت فقط به حساب بانکی تأییدشده‌ی شما انجام می‌شود."
            : "پس از پرداخت موفق، موجودی شما از دفتر تراکنش به‌روزرسانی می‌شود."}{" "}
          این یک نمونه است و پرداخت واقعی انجام نمی‌شود.
        </p>
      </BottomSheet>
    </div>
  );
}
