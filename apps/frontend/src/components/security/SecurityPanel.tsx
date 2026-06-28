"use client";

import { useCallback, useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Badge";
import { SectionTitle, TrustNote } from "@/components/ui/Layout";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { SkeletonCard } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { useSession } from "@/components/session/SessionProvider";
import { IconShield } from "@/components/ui/icons";
import { bffGet, bffPost, BffError } from "@/lib/bff/apiClient";
import { formatRelativeTime } from "@/lib/format";
import type { DeviceSessionView } from "@/lib/bff/identityTypes";

const statusFa = { ACTIVE: "فعال", EXPIRED: "منقضی", REVOKED: "باطل‌شده" } as const;

/** BFF-backed device sessions (docs 002 §7, 005 §3). Safe metadata only. */
export function SecurityPanel() {
  const session = useSession();
  const toast = useToast();
  const [sessions, setSessions] = useState<DeviceSessionView[]>([]);
  const [nowIso, setNowIso] = useState<string | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoadError(false);
    try {
      setSessions(await bffGet<DeviceSessionView[]>("/api/device-sessions"));
      setNowIso(new Date().toISOString());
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
          icon={<IconShield size={30} />}
          title="برای مدیریت دستگاه‌ها وارد شوید"
          description="پس از ورود می‌توانید دستگاه‌های فعال حساب خود را ببینید و در صورت نیاز از حساب خارجشان کنید."
          ctaHref="/app/login"
          ctaLabel="ورود به صندوقچه"
        />
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="px-4 py-6">
        <ErrorState
          message="دریافت فهرست دستگاه‌ها ناموفق بود."
          onRetry={
            <Button variant="soft" size="sm" onClick={() => void load()}>
              تلاش دوباره
            </Button>
          }
        />
      </div>
    );
  }

  async function revokeOne(name: string) {
    setBusy(true);
    try {
      await bffPost("/api/device-sessions", { action: "revoke", session_id: name });
      await load();
      toast.show("دستگاه از حساب خارج شد.", "success");
    } catch (e) {
      toast.show(e instanceof BffError ? e.message : "خطا در خروج دستگاه.", "error");
    } finally {
      setBusy(false);
    }
  }

  async function revokeAll() {
    setBusy(true);
    try {
      const out = await bffPost<{ count: number }>("/api/device-sessions", { action: "revoke_all" });
      await load();
      toast.show(`${out.count} دستگاه دیگر از حساب خارج شد.`, "success");
    } catch (e) {
      toast.show(e instanceof BffError ? e.message : "خطا در خروج همه دستگاه‌ها.", "error");
    } finally {
      setBusy(false);
    }
  }

  const active = sessions.filter((s) => s.status === "ACTIVE");

  return (
    <div className="space-y-4 px-4 py-4">
      <Card className="flex items-center gap-3">
        <span className="grid size-11 place-items-center rounded-full bg-credit-bg text-credit">
          <IconShield size={24} />
        </span>
        <div>
          <p className="text-body font-semibold text-ink">حساب شما ایمن است</p>
          <p className="text-caption text-ink-muted">دستگاه‌های فعال خود را بررسی کنید.</p>
        </div>
      </Card>

      <section>
        <SectionTitle className="mb-2">دستگاه‌های فعال</SectionTitle>
        {sessions.length === 0 ? (
          <EmptyState
            icon={<IconShield size={30} />}
            title="هنوز دستگاه فعالی ثبت نشده است"
            description="با ورود از هر دستگاه، نشست آن همین‌جا نمایش داده می‌شود تا بتوانید آن را مدیریت کنید."
            ctaHref="/app/home"
            ctaLabel="رفتن به داشبورد"
          />
        ) : (
          <Card padded={false}>
            <ul className="divide-y divide-border">
              {sessions.map((s) => (
                <li key={s.name} className="flex items-center justify-between gap-2 px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-body text-ink">{s.user_agent || "دستگاه ناشناس"}</p>
                    <p className="text-caption text-ink-faint">
                      {statusFa[s.status]}
                      {s.last_seen_at && nowIso
                        ? ` · ${formatRelativeTime(s.last_seen_at, nowIso)}`
                        : ""}
                    </p>
                  </div>
                  {s.is_current ? (
                    <Chip tone="credit">این دستگاه</Chip>
                  ) : s.status === "ACTIVE" ? (
                    <Button variant="soft" size="sm" disabled={busy} onClick={() => void revokeOne(s.name)}>
                      خروج
                    </Button>
                  ) : (
                    <Chip tone="neutral">{statusFa[s.status]}</Chip>
                  )}
                </li>
              ))}
            </ul>
          </Card>
        )}
      </section>

      <Button
        variant="danger"
        size="lg"
        fullWidth
        loading={busy}
        disabled={active.length <= 1}
        onClick={() => void revokeAll()}
      >
        خروج از همه‌ی دستگاه‌ها
      </Button>

      <TrustNote>
        خروج از همه‌ی دستگاه‌ها، همه‌ی نشست‌های فعال جز دستگاه فعلی را می‌بندد. اطلاعات دستگاه به‌صورت
        هش‌شده نگه‌داری می‌شود و انگشت‌نگاری تهاجمی انجام نمی‌شود.
      </TrustNote>
    </div>
  );
}
