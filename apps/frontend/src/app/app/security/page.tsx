import { SubHeader } from "@/components/layout/Headers";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Badge";
import { ToastButton } from "@/components/ui/ToastButton";
import { SectionTitle, TrustNote } from "@/components/ui/Layout";
import { IconShield } from "@/components/ui/icons";
import { formatRelativeTime } from "@/lib/format";
import { MOCK_NOW, mockDeviceSessions } from "@/lib/mock";

/** Device sessions + recent activity (docs 002 §7 `/app/security`). Mock-only. */
export default function SecurityPage() {
  return (
    <div>
      <SubHeader title="امنیت" />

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
          <Card padded={false}>
            <ul className="divide-y divide-border">
              {mockDeviceSessions.map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-2 px-4 py-3">
                  <div>
                    <p className="text-body text-ink">{s.deviceFa}</p>
                    <p className="text-caption text-ink-faint">
                      {s.locationFa} · {formatRelativeTime(s.lastActiveAt, MOCK_NOW)}
                    </p>
                  </div>
                  {s.current ? (
                    <Chip tone="credit">این دستگاه</Chip>
                  ) : (
                    <Chip tone="neutral">فعال</Chip>
                  )}
                </li>
              ))}
            </ul>
          </Card>
        </section>

        <ToastButton
          variant="danger"
          size="lg"
          fullWidth
          message="از همه‌ی دستگاه‌ها خارج شدید (نمونه)"
          tone="success"
        >
          خروج از همه‌ی دستگاه‌ها
        </ToastButton>

        <TrustNote>خروج از همه‌ی دستگاه‌ها، همه‌ی نشست‌های فعال جز دستگاه فعلی را می‌بندد.</TrustNote>
      </div>
    </div>
  );
}
