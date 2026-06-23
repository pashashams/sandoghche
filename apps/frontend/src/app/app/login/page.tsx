"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { SubHeader } from "@/components/layout/Headers";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { TrustNote } from "@/components/ui/Layout";
import { useToast } from "@/components/ui/Toast";
import { useSession } from "@/components/session/SessionProvider";
import { bffPost, BffError } from "@/lib/bff/apiClient";
import { toLatinDigits, toPersianDigits } from "@/lib/format";
import type { OtpRequestResult, SessionInfo } from "@/lib/bff/identityTypes";
import type { ProfileView } from "@/lib/bff/identityTypes";

/**
 * OTP login/register (docs 002 §7, 005 §3). Two steps: request a code, then
 * verify it. On success the BFF opens the session and we return to the home
 * dashboard. No financial action happens here. In sandbox (mock) mode the code
 * is shown to make the flow self-serve.
 */
export default function LoginPage() {
  const router = useRouter();
  const toast = useToast();
  const session = useSession();

  const [step, setStep] = useState<"mobile" | "code">("mobile");
  const [mobile, setMobile] = useState("");
  const [code, setCode] = useState("");
  const [devCode, setDevCode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function requestOtp() {
    setError(null);
    setLoading(true);
    try {
      const res = await bffPost<OtpRequestResult>("/api/auth/otp/request", { mobile });
      setMobile(res.mobile);
      setDevCode(res.dev_code ?? null);
      setStep("code");
      toast.show("کد تأیید ارسال شد.", "info");
    } catch (e) {
      setError(e instanceof BffError ? e.message : "خطا در ارسال کد.");
    } finally {
      setLoading(false);
    }
  }

  async function verifyOtp() {
    setError(null);
    setLoading(true);
    try {
      await bffPost<{ session: SessionInfo; profile: ProfileView }>("/api/auth/otp/verify", {
        mobile,
        code,
      });
      await session.refresh();
      toast.show("خوش آمدید.", "success");
      router.push("/app/home");
    } catch (e) {
      setError(e instanceof BffError ? e.message : "خطا در تأیید کد.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <SubHeader title="ورود / ثبت‌نام" />

      <div className="space-y-4 px-4 py-5">
        <Card asset>
          <p className="text-body font-semibold text-ink">
            {step === "mobile" ? "ورود با شماره موبایل" : "کد تأیید را وارد کنید"}
          </p>
          <p className="mt-1 text-caption text-ink-muted">
            {step === "mobile"
              ? "کد تأیید به شماره‌ی شما پیامک می‌شود."
              : `کد پیامک‌شده به ${toPersianDigits(mobile)} را وارد کنید.`}
          </p>

          <div className="mt-4 space-y-3">
            {step === "mobile" ? (
              <Input
                label="شماره موبایل"
                inputMode="numeric"
                dir="ltr"
                className="nums text-left"
                placeholder="09xxxxxxxxx"
                value={mobile}
                onChange={(e) => setMobile(toLatinDigits(e.target.value).replace(/[^0-9]/g, ""))}
                error={error ?? undefined}
              />
            ) : (
              <Input
                label="کد تأیید"
                inputMode="numeric"
                dir="ltr"
                className="nums text-left tracking-widest"
                placeholder="------"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(toLatinDigits(e.target.value).replace(/[^0-9]/g, ""))}
                error={error ?? undefined}
                hint={devCode ? `کد آزمایشی (sandbox): ${toPersianDigits(devCode)}` : undefined}
              />
            )}

            {step === "mobile" ? (
              <Button
                variant="gold"
                size="lg"
                fullWidth
                loading={loading}
                disabled={mobile.length < 11}
                onClick={requestOtp}
              >
                دریافت کد تأیید
              </Button>
            ) : (
              <div className="space-y-2">
                <Button
                  variant="gold"
                  size="lg"
                  fullWidth
                  loading={loading}
                  disabled={code.length < 6}
                  onClick={verifyOtp}
                >
                  ورود
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  fullWidth
                  onClick={() => {
                    setStep("mobile");
                    setCode("");
                    setError(null);
                  }}
                >
                  ویرایش شماره موبایل
                </Button>
              </div>
            )}
          </div>
        </Card>

        <TrustNote>
          ورود تنها با کد یک‌بارمصرف انجام می‌شود. شماره‌ی موبایل شما در دفترچه‌ی تراکنش ذخیره نمی‌شود و
          داده‌ی مالی در این مرحله جابه‌جا نمی‌شود.
        </TrustNote>
      </div>
    </div>
  );
}
