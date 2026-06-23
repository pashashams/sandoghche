"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Chip } from "@/components/ui/Badge";
import { DataRow, Divider, SectionTitle, TrustNote } from "@/components/ui/Layout";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { SkeletonCard } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { useSession } from "@/components/session/SessionProvider";
import { IconPlus, IconUser } from "@/components/ui/icons";
import { bffGet, bffPost, BffError } from "@/lib/bff/apiClient";
import { toLatinDigits, toPersianDigits } from "@/lib/format";
import type { BankAccountView, ProfileView } from "@/lib/bff/identityTypes";

const bankTone = { VERIFIED: "credit", PENDING: "warn", REJECTED: "debit", SUSPENDED: "debit" } as const;
const bankLabel = {
  VERIFIED: "تأییدشده",
  PENDING: "در حال بررسی",
  REJECTED: "ردشده",
  SUSPENDED: "معلق",
} as const;

/** BFF-backed profile + bank accounts (docs 002 §7, 005 §2). PII masked; no PAN stored. */
export function ProfilePanel() {
  const session = useSession();
  const router = useRouter();
  const toast = useToast();

  const [profile, setProfile] = useState<ProfileView | null>(null);
  const [banks, setBanks] = useState<BankAccountView[]>([]);
  const [loadError, setLoadError] = useState(false);
  const [editing, setEditing] = useState(false);
  const [adding, setAdding] = useState(false);

  const load = useCallback(async () => {
    setLoadError(false);
    try {
      const [p, b] = await Promise.all([
        bffGet<ProfileView>("/api/profile/me"),
        bffGet<BankAccountView[]>("/api/bank-accounts"),
      ]);
      setProfile(p);
      setBanks(b);
    } catch {
      setLoadError(true);
    }
  }, []);

  useEffect(() => {
    if (session.authenticated) void load();
  }, [session.authenticated, load]);

  if (session.loading) {
    return (
      <div className="space-y-4 px-4 py-4">
        <SkeletonCard lines={2} />
        <SkeletonCard lines={2} />
      </div>
    );
  }

  if (!session.authenticated) {
    return (
      <div className="px-4 py-6">
        <EmptyState
          icon={<IconUser size={30} />}
          title="برای دیدن پروفایل وارد شوید"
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
          message="دریافت اطلاعات پروفایل ناموفق بود."
          onRetry={
            <Button variant="soft" size="sm" onClick={() => void load()}>
              تلاش دوباره
            </Button>
          }
        />
      </div>
    );
  }

  async function verifyBank(name: string) {
    try {
      const updated = await bffPost<BankAccountView>("/api/bank-accounts/verify", {
        bank_account: name,
      });
      setBanks((prev) => prev.map((b) => (b.name === name ? updated : b)));
      await session.refresh();
      toast.show("حساب بانکی تأیید شد.", "success");
    } catch (e) {
      toast.show(e instanceof BffError ? e.message : "تأیید حساب ناموفق بود.", "error");
      void load();
    }
  }

  async function logout() {
    try {
      await bffPost("/api/auth/logout");
    } catch {
      /* even if revoke fails, drop the local session below */
    }
    await session.refresh();
    router.push("/app/login");
  }

  const tierNumber = profile ? toPersianDigits(profile.kyc_tier.replace("T", "")) : "۰";

  return (
    <div className="space-y-4 px-4 py-4">
      <Card>
        <div className="flex items-center gap-3">
          <span className="grid size-12 place-items-center rounded-full bg-surface-sunken text-ink-muted">
            <IconUser size={26} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-body font-semibold text-ink">{profile?.full_name}</p>
            <p className="nums text-caption text-ink-muted" dir="ltr">
              {profile ? toPersianDigits(profile.mobile_masked) : ""}
            </p>
          </div>
          <Chip tone="info">سطح {tierNumber}</Chip>
        </div>

        <div className="mt-3 rounded-md bg-surface-sunken px-3">
          <DataRow
            label="کد ملی"
            value={
              <span className="nums" dir="ltr">
                {profile?.national_id_masked ? toPersianDigits(profile.national_id_masked) : "—"}
              </span>
            }
          />
          <Divider />
          <DataRow label="ایمیل" value={profile?.email || "—"} />
        </div>

        {editing ? (
          <EditProfileForm
            initial={profile}
            onCancel={() => setEditing(false)}
            onSaved={(p) => {
              setProfile(p);
              setEditing(false);
              toast.show("پروفایل به‌روزرسانی شد.", "success");
            }}
          />
        ) : (
          <Button variant="outline" size="md" fullWidth className="mt-3" onClick={() => setEditing(true)}>
            ویرایش نام و ایمیل
          </Button>
        )}
      </Card>

      <section>
        <SectionTitle
          className="mb-2"
          action={
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<IconPlus size={18} />}
              onClick={() => setAdding((v) => !v)}
            >
              افزودن حساب
            </Button>
          }
        >
          حساب‌های بانکی
        </SectionTitle>

        {adding && (
          <div className="mb-3">
            <AddBankForm
              onCancel={() => setAdding(false)}
              onAdded={(b) => {
                setBanks((prev) => [b, ...prev]);
                setAdding(false);
                toast.show("حساب بانکی افزوده شد؛ اکنون آن را تأیید کنید.", "success");
              }}
            />
          </div>
        )}

        <Card padded={false}>
          {banks.length === 0 ? (
            <p className="px-4 py-6 text-center text-caption text-ink-muted">
              هنوز حساب بانکی ثبت نکرده‌اید.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {banks.map((b) => (
                <li key={b.name} className="flex items-center justify-between gap-2 px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-body text-ink">{b.bank_name || "حساب بانکی"}</p>
                    <p className="nums text-caption text-ink-faint" dir="ltr">
                      {toPersianDigits(b.iban_masked)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Chip tone={bankTone[b.status]}>{bankLabel[b.status]}</Chip>
                    {b.status === "PENDING" && (
                      <Button variant="soft" size="sm" onClick={() => void verifyBank(b.name)}>
                        تأیید
                      </Button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </section>

      <Button variant="danger" size="lg" fullWidth onClick={() => void logout()}>
        خروج از حساب
      </Button>

      <TrustNote>
        برداشت فقط به حساب بانکی تأییدشده و به‌نام خودتان امکان‌پذیر است. شماره‌کارت کامل هرگز ذخیره
        نمی‌شود (فقط ۶ رقم اول و ۴ رقم آخر).
      </TrustNote>
    </div>
  );
}

function EditProfileForm({
  initial,
  onCancel,
  onSaved,
}: {
  initial: ProfileView | null;
  onCancel: () => void;
  onSaved: (p: ProfileView) => void;
}) {
  const [fullName, setFullName] = useState(initial?.full_name ?? "");
  const [email, setEmail] = useState(initial?.email ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    setSaving(true);
    setError(null);
    try {
      const p = await bffPost<ProfileView>("/api/profile/update", {
        full_name: fullName,
        email,
      });
      onSaved(p);
    } catch (e) {
      setError(e instanceof BffError ? e.message : "ذخیره ناموفق بود.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mt-3 space-y-3">
      <Input label="نام و نام خانوادگی" value={fullName} onChange={(e) => setFullName(e.target.value)} />
      <Input
        label="ایمیل"
        dir="ltr"
        className="text-left"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={error ?? undefined}
      />
      <div className="flex gap-2">
        <Button variant="gold" size="md" fullWidth loading={saving} onClick={save}>
          ذخیره
        </Button>
        <Button variant="ghost" size="md" onClick={onCancel}>
          انصراف
        </Button>
      </div>
    </div>
  );
}

function AddBankForm({
  onCancel,
  onAdded,
}: {
  onCancel: () => void;
  onAdded: (b: BankAccountView) => void;
}) {
  const [iban, setIban] = useState("");
  const [holder, setHolder] = useState("");
  const [bankName, setBankName] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    setError(null);
    if (!/^IR\d{24}$/.test(iban)) {
      setError("شماره شبا باید با IR و ۲۴ رقم باشد.");
      return;
    }
    setSaving(true);
    try {
      const b = await bffPost<BankAccountView>("/api/bank-accounts", {
        iban,
        account_holder_name: holder,
        bank_name: bankName,
      });
      onAdded(b);
    } catch (e) {
      setError(e instanceof BffError ? e.message : "افزودن حساب ناموفق بود.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <div className="space-y-3">
        <Input
          label="شماره شبا"
          dir="ltr"
          className="nums text-left"
          placeholder="IR000000000000000000000000"
          value={iban}
          onChange={(e) => setIban(toLatinDigits(e.target.value).toUpperCase().replace(/[^IR0-9]/g, ""))}
          error={error ?? undefined}
        />
        <Input label="نام صاحب حساب" value={holder} onChange={(e) => setHolder(e.target.value)} />
        <Input label="نام بانک" value={bankName} onChange={(e) => setBankName(e.target.value)} />
        <div className="flex gap-2">
          <Button variant="gold" size="md" fullWidth loading={saving} onClick={save}>
            افزودن
          </Button>
          <Button variant="ghost" size="md" onClick={onCancel}>
            انصراف
          </Button>
        </div>
      </div>
    </Card>
  );
}
