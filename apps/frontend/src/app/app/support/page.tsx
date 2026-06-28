import { SubHeader } from "@/components/layout/Headers";
import { Card } from "@/components/ui/Card";
import { ToastButton } from "@/components/ui/ToastButton";
import { SectionTitle, TrustNote } from "@/components/ui/Layout";
import { IconHeadset } from "@/components/ui/icons";
import { mockFaqs } from "@/lib/mock";

/** Support: FAQ + contact (docs 002 §7 `/app/support`). Mock-only ticketing. */
export default function SupportPage() {
  return (
    <div>
      <SubHeader title="پشتیبانی" />

      <div className="space-y-4 px-4 py-4">
        <Card className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-full bg-info-bg text-info">
            <IconHeadset size={24} />
          </span>
          <div>
            <p className="text-body font-semibold text-ink">چطور می‌توانیم کمک کنیم؟</p>
            <p className="text-caption text-ink-muted">پاسخ پرسش‌های پرتکرار را ببینید یا تیکت ثبت کنید.</p>
          </div>
        </Card>

        <section>
          <SectionTitle className="mb-2">پرسش‌های پرتکرار</SectionTitle>
          <Card padded={false}>
            <ul className="divide-y divide-border">
              {mockFaqs.map((f) => (
                <li key={f.q}>
                  <details className="group px-4 py-3">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-body font-medium text-ink">
                      {f.q}
                      <span aria-hidden className="text-ink-faint transition-transform group-open:rotate-90">
                        ‹
                      </span>
                    </summary>
                    <p className="mt-2 text-caption leading-relaxed text-ink-muted">{f.a}</p>
                  </details>
                </li>
              ))}
            </ul>
          </Card>
        </section>

        <div className="space-y-2">
          <p className="text-caption text-ink-muted">پاسخ پرسش خود را پیدا نکردید؟ تیکت ثبت کنید تا تیم پشتیبانی پیگیری کند.</p>
          <ToastButton variant="gold" size="lg" fullWidth message="تیکت پشتیبانی ثبت شد (نمونه)" tone="success">
            ثبت تیکت پشتیبانی
          </ToastButton>
        </div>

        <TrustNote>تیم پشتیبانی در ساعات کاری پاسخگوی شماست. این صفحه نمونه است و تیکت واقعی ثبت نمی‌شود.</TrustNote>
      </div>
    </div>
  );
}
