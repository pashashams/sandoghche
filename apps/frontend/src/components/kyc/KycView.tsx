"use client";

import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Badge";
import { TrustNote } from "@/components/ui/Layout";
import { useToast } from "@/components/ui/Toast";
import { IconBadge, IconCheck } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { kycStatusFa } from "@/lib/labels";
import type { KycStatus } from "@/lib/types";

type StepState = "done" | "current" | "todo";
interface Step {
  title: string;
  desc: string;
  state: StepState;
}

/** KYC wizard (docs 002 §7 `/app/kyc`). Provider-pluggable; explicit PENDING state. */
export function KycView({ kyc }: { kyc: KycStatus }) {
  const toast = useToast();
  const verified = kyc.status === "VERIFIED";

  const steps: Step[] = verified
    ? [
        { title: "تأیید شماره موبایل", desc: "انجام شد", state: "done" },
        { title: "اطلاعات هویتی", desc: "ثبت و تأیید شد", state: "done" },
        { title: "استعلام شاهکار", desc: "تطبیق کد ملی و شماره موبایل", state: "done" },
        { title: "ارتقاء به سطح ۲", desc: "برای افزایش سقف برداشت", state: "current" },
      ]
    : [
        { title: "تأیید شماره موبایل", desc: "انجام شد", state: "done" },
        { title: "اطلاعات هویتی", desc: "کد ملی و تاریخ تولد", state: "current" },
        { title: "استعلام شاهکار", desc: "تطبیق کد ملی و شماره موبایل", state: "todo" },
        { title: "بررسی نهایی", desc: "تأیید توسط تیم احراز", state: "todo" },
      ];

  return (
    <div className="space-y-4 px-4 py-4">
      <Card className="flex items-center gap-3" asset={verified}>
        <span
          className={cn(
            "grid size-11 shrink-0 place-items-center rounded-full",
            verified ? "bg-credit-bg text-credit" : "bg-warn-bg text-warn",
          )}
        >
          <IconBadge size={24} />
        </span>
        <div>
          <p className="text-body font-semibold text-ink">
            وضعیت احراز هویت: {kycStatusFa[kyc.status]}
          </p>
          <p className="text-caption text-ink-muted">
            سطح فعلی: <span className="nums">{kyc.tier.replace("T", "")}</span>
          </p>
        </div>
      </Card>

      <ol className="relative space-y-1">
        {steps.map((s, i) => (
          <li key={s.title} className="flex gap-3">
            <div className="flex flex-col items-center">
              <span
                className={cn(
                  "grid size-7 place-items-center rounded-full border text-caption font-semibold",
                  s.state === "done"
                    ? "border-credit bg-credit-bg text-credit"
                    : s.state === "current"
                      ? "border-gold-500 bg-gold-50 text-gold-700"
                      : "border-border-strong bg-surface text-ink-faint",
                )}
              >
                {s.state === "done" ? <IconCheck size={15} /> : i + 1}
              </span>
              {i < steps.length - 1 && <span className="my-1 w-px flex-1 bg-border" />}
            </div>
            <div className="pb-4">
              <p className="text-body font-medium text-ink">{s.title}</p>
              <p className="text-caption text-ink-muted">{s.desc}</p>
              {s.state === "current" && (
                <Chip tone="info" className="mt-1.5">
                  مرحله‌ی فعلی
                </Chip>
              )}
            </div>
          </li>
        ))}
      </ol>

      <Button
        variant="gold"
        size="lg"
        fullWidth
        onClick={() =>
          toast.show(
            verified ? "درخواست ارتقاء سطح ثبت شد (نمونه)" : "اطلاعات برای بررسی ارسال شد (نمونه)",
            "success",
          )
        }
      >
        {verified ? "ارتقاء به سطح ۲" : "ادامه‌ی احراز هویت"}
      </Button>

      <TrustNote>
        احراز هویت با ارائه‌دهنده‌ی رسمی (شاهکار) انجام می‌شود. این صفحه نمونه است و استعلام واقعی انجام نمی‌شود.
      </TrustNote>
    </div>
  );
}
