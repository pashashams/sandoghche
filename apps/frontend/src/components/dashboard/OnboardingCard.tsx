import Link from "next/link";
import { Card, CardHeader } from "@/components/ui/Card";
import { LinkButton } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { toPersianDigits } from "@/lib/format";
import {
  IconCheck,
  IconChevronLeft,
  IconBadge,
  IconRefresh,
  IconWallet,
  IconArrowDown,
  IconCoins,
} from "@/components/ui/icons";

interface OnboardingFlags {
  kycVerified: boolean;
  hasWallet: boolean;
  hasOrders: boolean;
  hasAssets: boolean;
}

/**
 * Adaptive "getting started" card for the dashboard. The 5-step path is the
 * canonical onboarding sequence; each step's done-state is derived from real
 * dashboard signals, so the card shows progress (✓ done, highlighted next step)
 * rather than a static checklist. No persistence/dismiss — it simply reflects
 * account state. All routes are real app routes.
 */
export function OnboardingCard({ kycVerified, hasWallet, hasOrders, hasAssets }: OnboardingFlags) {
  const traded = hasOrders || hasAssets;

  const steps = [
    { label: "تکمیل احراز هویت", cta: "تکمیل احراز هویت", href: "/app/kyc", done: kycVerified, Icon: IconBadge },
    { label: "بررسی قیمت طلا و نقره", cta: "بررسی قیمت‌ها", href: "/app/buy", done: traded, Icon: IconRefresh },
    { label: "شارژ کیف پول", cta: "شارژ کیف پول", href: "/app/wallet", done: hasWallet, Icon: IconWallet },
    { label: "ثبت سفارش خرید", cta: "شروع خرید", href: "/app/buy", done: traded, Icon: IconArrowDown },
    { label: "پیگیری دارایی‌ها", cta: "مشاهده دارایی‌ها", href: "/app/assets", done: hasAssets, Icon: IconCoins },
  ];

  const total = steps.length;
  const doneCount = steps.filter((s) => s.done).length;
  const nextIndex = steps.findIndex((s) => !s.done);
  const next = nextIndex >= 0 ? steps[nextIndex] : undefined;

  return (
    <Card asset>
      <CardHeader
        title="قدم‌های شروع در صندوقچه"
        action={
          <span
            className={cn(
              "nums rounded-full px-2 py-0.5 text-caption font-semibold",
              next ? "bg-surface-sunken text-ink-muted" : "bg-credit-bg text-credit",
            )}
          >
            {toPersianDigits(doneCount)} از {toPersianDigits(total)}
          </span>
        }
      />
      <p className="-mt-1 mb-3 text-caption text-ink-muted">
        {next
          ? "برای شروع خرید و مدیریت دارایی، این مسیر را کامل کنید."
          : "حساب شما آماده است؛ می‌توانید خرید و فروش کنید."}
      </p>

      <ol className="space-y-1">
        {steps.map((s, i) => {
          const isNext = i === nextIndex;
          return (
            <li key={s.label}>
              <Link
                href={s.href}
                aria-current={isNext ? "step" : undefined}
                className={cn(
                  "-mx-1.5 flex items-center gap-3 rounded-md px-1.5 py-2 transition-colors",
                  isNext ? "bg-surface-sunken" : "hover:bg-surface-sunken",
                )}
              >
                <span
                  className={cn(
                    "grid size-7 shrink-0 place-items-center rounded-full border",
                    s.done
                      ? "border-credit bg-credit-bg text-credit"
                      : isNext
                        ? "border-info bg-info-bg text-info"
                        : "border-border-strong bg-surface text-ink-faint",
                  )}
                >
                  {s.done ? <IconCheck size={15} /> : <s.Icon size={15} />}
                </span>
                <span
                  className={cn("flex-1 text-body", s.done ? "text-ink-muted" : "font-medium text-ink")}
                >
                  {s.label}
                </span>
                {isNext && <span className="text-caption font-semibold text-info">بعدی</span>}
                <IconChevronLeft size={18} className="shrink-0 text-ink-faint" />
              </Link>
            </li>
          );
        })}
      </ol>

      <LinkButton
        href={next ? next.href : "/app/buy"}
        variant="gold"
        size="md"
        fullWidth
        className="mt-3"
      >
        {next ? next.cta : "شروع خرید"}
      </LinkButton>
    </Card>
  );
}
