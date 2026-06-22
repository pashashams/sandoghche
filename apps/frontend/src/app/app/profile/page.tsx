import { SubHeader } from "@/components/layout/Headers";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Badge";
import { ToastButton } from "@/components/ui/ToastButton";
import { DataRow, Divider, SectionTitle, TrustNote } from "@/components/ui/Layout";
import { IconPlus, IconUser } from "@/components/ui/icons";
import { formatDateFa } from "@/lib/format";
import { mockBankAccounts, mockProfile } from "@/lib/mock";

const bankTone = { VERIFIED: "credit", PENDING: "warn", REJECTED: "debit" } as const;
const bankLabel = { VERIFIED: "تأییدشده", PENDING: "در حال بررسی", REJECTED: "ردشده" } as const;

/** Profile + bank accounts (docs 002 §7 `/app/profile`). Mock-only; PII masked. */
export default function ProfilePage() {
  return (
    <div>
      <SubHeader title="پروفایل" />

      <div className="space-y-4 px-4 py-4">
        <Card>
          <div className="flex items-center gap-3">
            <span className="grid size-12 place-items-center rounded-full bg-surface-sunken text-ink-muted">
              <IconUser size={26} />
            </span>
            <div>
              <p className="text-body font-semibold text-ink">{mockProfile.fullNameFa}</p>
              <p className="nums text-caption text-ink-muted" dir="ltr">
                {mockProfile.mobileMasked}
              </p>
            </div>
          </div>
          <div className="mt-3 rounded-md bg-surface-sunken px-3">
            <DataRow label="کد ملی" value={<span className="nums" dir="ltr">{mockProfile.nationalIdMasked}</span>} />
            <Divider />
            <DataRow label="تاریخ عضویت" value={formatDateFa(mockProfile.joinedAt)} />
          </div>
        </Card>

        <section>
          <SectionTitle
            className="mb-2"
            action={
              <ToastButton
                variant="ghost"
                size="sm"
                leftIcon={<IconPlus size={18} />}
                message="افزودن حساب بانکی (نمونه)"
              >
                افزودن حساب
              </ToastButton>
            }
          >
            حساب‌های بانکی
          </SectionTitle>
          <Card padded={false}>
            <ul className="divide-y divide-border">
              {mockBankAccounts.map((b) => (
                <li key={b.name} className="flex items-center justify-between gap-2 px-4 py-3">
                  <div>
                    <p className="text-body text-ink">{b.bankNameFa}</p>
                    <p className="nums text-caption text-ink-faint" dir="ltr">
                      {b.cardMasked}
                    </p>
                  </div>
                  <Chip tone={bankTone[b.status]}>{bankLabel[b.status]}</Chip>
                </li>
              ))}
            </ul>
          </Card>
        </section>

        <TrustNote>
          برداشت فقط به حساب بانکی تأییدشده و به‌نام خودتان امکان‌پذیر است. شماره‌کارت کامل هرگز ذخیره‌ی محلی نمی‌شود.
        </TrustNote>
      </div>
    </div>
  );
}
