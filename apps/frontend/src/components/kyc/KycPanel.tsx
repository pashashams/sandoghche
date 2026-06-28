"use client";

import { useCallback, useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { TrustNote } from "@/components/ui/Layout";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { SkeletonCard } from "@/components/ui/Skeleton";
import { LinkButton } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { useSession } from "@/components/session/SessionProvider";
import { IconBadge, IconCheck } from "@/components/ui/icons";
import { bffGet, bffPost, BffError } from "@/lib/bff/apiClient";
import { kycStatusFa } from "@/lib/labels";
import { toLatinDigits, toPersianDigits } from "@/lib/format";
import { cn } from "@/lib/cn";
import type { KycStatusView } from "@/lib/bff/identityTypes";

/** BFF-backed KYC flow (docs 002 §7, 005 §1). Mock Shahkar; no money movement. */
export function KycPanel() {
  const session = useSession();
  const toast = useToast();
  const [status, setStatus] = useState<KycStatusView | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [nationalId, setNationalId] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setLoadError(false);
    try {
      setStatus(await bffGet<KycStatusView>("/api/kyc/status"));
    } catch {
      setLoadError(true);
    }
  }, []);

  useEffect(() => {
    if (session.authenticated) void load();
  }, [session.authenticated, load]);

  if (session.loading) {
    return (
      <div className="px-4 py-4">
        <SkeletonCard lines={3} />
      </div>
    );
  }

  if (!session.authenticated) {
    return (
      <div className="px-4 py-6">
        <EmptyState
          icon={<IconBadge size={30} />}
          title="برای احراز هویت ابتدا وارد شوید"
          description="احراز هویت پس از ورود با کد یک‌بارمصرف انجام می‌شود."
          ctaHref="/app/login"
          ctaLabel="ورود به حساب"
        />
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="px-4 py-6">
        <ErrorState
          message="دریافت وضعیت احراز هویت ناموفق بود."
          onRetry={
            <Button variant="soft" size="sm" onClick={() => void load()}>
              تلاش دوباره
            </Button>
          }
        />
      </div>
    );
  }

  const verified = status?.kyc_status === "VERIFIED";
  const tierNumber = status ? toPersianDigits(status.kyc_tier.replace("T", "")) : "۰";

  async function submit() {
    setFormError(null);
    if (!/^\d{10}$/.test(nationalId)) {
      setFormError("کد ملی باید ۱۰ رقم باشد.");
      return;
    }
    setSubmitting(true);
    try {
      const next = await bffPost<KycStatusView>("/api/kyc/submit", { national_id: nationalId });
      setStatus(next);
      await session.refresh();
      toast.show(
        next.kyc_status === "VERIFIED"
          ? "احراز هویت با موفقیت تأیید شد."
          : "اطلاعات برای بررسی ثبت شد.",
        next.kyc_status === "REJECTED" ? "error" : "success",
      );
    } catch (e) {
      setFormError(e instanceof BffError ? e.message : "ارسال اطلاعات ناموفق بود.");
    } finally {
      setSubmitting(false);
    }
  }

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
        <div className="min-w-0">
          <p className="text-body font-semibold text-ink">
            وضعیت احراز هویت: {status ? kycStatusFa[status.kyc_status] : "—"}
          </p>
          <p className="text-caption text-ink-muted">
            سطح فعلی: <span className="nums">{tierNumber}</span>
          </p>
        </div>
      </Card>

      {verified ? (
        <Card className="flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-full bg-credit-bg text-credit">
            <IconCheck size={20} />
          </span>
          <p className="text-body text-ink">
            احراز هویت شما کامل است. اکنون امکان شارژ و معامله را دارید.
          </p>
        </Card>
      ) : (
        <Card>
          <p className="text-body font-semibold text-ink">تکمیل احراز هویت</p>
          <p className="mt-1 text-caption text-ink-muted">
            برای عملیات مالی، احراز هویت لازم است. کد ملی شما با شماره موبایل از طریق استعلام رسمی (شاهکار) تطبیق داده می‌شود.
          </p>
          <div className="mt-3 space-y-3">
            <Input
              label="کد ملی"
              inputMode="numeric"
              dir="ltr"
              className="nums text-left"
              placeholder="کد ملی ۱۰ رقمی"
              maxLength={10}
              value={nationalId}
              onChange={(e) =>
                setNationalId(toLatinDigits(e.target.value).replace(/[^0-9]/g, ""))
              }
              error={formError ?? undefined}
            />
            <Button
              variant="gold"
              size="lg"
              fullWidth
              loading={submitting}
              disabled={nationalId.length !== 10}
              onClick={submit}
            >
              ارسال برای احراز
            </Button>
            {status?.kyc_status === "PENDING" && (
              <Chip tone="info">درخواست شما در حال بررسی است.</Chip>
            )}
            {status?.kyc_status === "REJECTED" && (
              <Chip tone="debit">استعلام تأیید نشد؛ اطلاعات را بررسی کنید.</Chip>
            )}
          </div>
        </Card>
      )}

      {verified && (
        <LinkButton href="/app/profile" variant="outline" size="lg" fullWidth>
          افزودن حساب بانکی برای ارتقاء به سطح ۲
        </LinkButton>
      )}

      <TrustNote>
        احراز هویت با ارائه‌دهنده‌ی رسمی انجام می‌شود. در این نسخه از آداپتور آزمایشی (mock) استفاده
        می‌شود و استعلام واقعی انجام نمی‌گیرد.
      </TrustNote>
    </div>
  );
}
