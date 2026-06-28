"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { SubHeader } from "@/components/layout/Headers";
import { Card, CardHeader } from "@/components/ui/Card";
import { Button, LinkButton } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { TrustNote } from "@/components/ui/Layout";
import { useToast } from "@/components/ui/Toast";
import { useSession } from "@/components/session/SessionProvider";
import { bffPost, BffError } from "@/lib/bff/apiClient";
import { toLatinDigits, toPersianDigits } from "@/lib/format";
import { IconChest } from "@/components/marketing/icons";
import { IconShield, IconClock, IconBadge, IconList } from "@/components/ui/icons";
import type { OtpRequestResult, SessionInfo, ProfileView } from "@/lib/bff/identityTypes";

const TRUST_NOTES: { icon: (p: { size?: number; className?: string }) => React.ReactNode; text: string }[] = [
  { icon: IconShield, text: "ورود امن با شماره موبایل" },
  { icon: IconClock, text: "قیمت نهایی هنگام ثبت سفارش در وب‌اپ مشخص می‌شود" },
  { icon: IconBadge, text: "احراز هویت برای عملیات مالی لازم است" },
  { icon: IconList, text: "دارایی‌ها و سفارش‌ها در داشبورد قابل پیگیری هستند" },
];

const NEXT_STEPS = [
  "ورود با شماره موبایل",
  "مشاهده داشبورد",
  "تکمیل احراز هویت",
  "شارژ کیف پول",
  "شروع خرید طلا یا نقره",
];

/**
 * Branded OTP login/entry. Auth logic is unchanged from the original page: two
 * steps (request code → verify), then the BFF opens the session. The page adds
 * product context (why you're here + what happens next) and a contextual hint
 * derived from the marketing `source`. `returnTo` is a validated internal path.
 */
export function LoginView({ hint, returnTo }: { hint: string; returnTo: string }) {
  const router = useRouter();
  const toast = useToast();
  const session = useSession();

  const [step, setStep] = useState<"mobile" | "code">("mobile");
  const [mobile, setMobile] = useState("");
  const [code, setCode] = useState("");
  const [devCode, setDevCode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const alreadySignedIn = session.authenticated && !session.loading;

  // Already-authenticated users shouldn't be stuck here — send them onward.
  // router.replace (not push) avoids stacking history; returnTo is an internal
  // app path that never routes back to /app/login, so there is no loop.
  useEffect(() => {
    if (alreadySignedIn) router.replace(returnTo);
  }, [alreadySignedIn, returnTo, router]);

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
      router.push(returnTo);
    } catch (e) {
      setError(e instanceof BffError ? e.message : "خطا در تأیید کد.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <SubHeader title="ورود به صندوقچه" />

      <div className="space-y-4 px-4 py-5">
        {alreadySignedIn ? (
          <Card asset>
            <p className="text-body font-semibold text-ink">شما وارد شده‌اید</p>
            <p className="mt-1 text-caption text-ink-muted">
              برای مدیریت کیف پول، دارایی‌ها و سفارش‌ها به داشبورد بروید.
            </p>
            <LinkButton href={returnTo} variant="gold" size="lg" fullWidth className="mt-4">
              رفتن به داشبورد
            </LinkButton>
          </Card>
        ) : (
          <>
            {/* Brand intro */}
            <div className="pt-1 text-center">
              <span className="mx-auto grid size-12 place-items-center rounded-xl bg-gold-50 text-gold-700 ring-1 ring-gold-200/70">
                <IconChest size={26} />
              </span>
              <p className="mx-auto mt-3 max-w-sm text-body leading-7 text-ink-muted">
                برای مدیریت کیف پول، خرید و فروش طلا و نقره، مشاهده دارایی‌ها و پیگیری سفارش‌ها وارد
                شوید.
              </p>
            </div>

            {/* Contextual hint from the marketing source (frontend-only) */}
            <div className="flex items-start gap-2.5 rounded-md border border-info/25 bg-info-bg px-3 py-2.5">
              <IconBadge size={18} className="mt-0.5 shrink-0 text-info" />
              <p className="text-caption leading-6 text-ink">{hint}</p>
            </div>

            {/* Login form — the primary action */}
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
                      ورود به صندوقچه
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

            {/* Trust notes */}
            <ul className="grid gap-2.5">
              {TRUST_NOTES.map((note) => {
                const Icon = note.icon;
                return (
                  <li key={note.text} className="flex items-start gap-2.5 text-caption text-ink-muted">
                    <Icon size={17} className="mt-0.5 shrink-0 text-trust" />
                    <span>{note.text}</span>
                  </li>
                );
              })}
            </ul>

            {/* What happens next */}
            <Card>
              <CardHeader title="قدم‌های بعدی" />
              <ol className="space-y-2.5">
                {NEXT_STEPS.map((label, i) => (
                  <li key={label} className="flex items-center gap-3">
                    <span className="nums grid size-6 shrink-0 place-items-center rounded-full bg-surface-sunken text-caption font-bold text-ink-muted">
                      {toPersianDigits(i + 1)}
                    </span>
                    <span className="text-body text-ink">{label}</span>
                  </li>
                ))}
              </ol>
            </Card>

            <TrustNote>
              ورود تنها با کد یک‌بارمصرف انجام می‌شود. شماره‌ی موبایل شما در دفترچه‌ی تراکنش ذخیره
              نمی‌شود و داده‌ی مالی در این مرحله جابه‌جا نمی‌شود.
            </TrustNote>
          </>
        )}
      </div>
    </div>
  );
}
