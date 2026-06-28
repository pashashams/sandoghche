"use client";

import { Button } from "@/components/ui/Button";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { SkeletonCard } from "@/components/ui/Skeleton";
import { IconUser } from "@/components/ui/icons";
import type { AppResource } from "@/lib/app/useAppResource";

/**
 * Renders the loading / unauthenticated / error states for an `AppResource`,
 * and delegates the ready state to `children`. Keeps every app panel honest and
 * consistent: a skeleton (never a fake zero), a sign-in invitation, or a
 * Persian error with a retry — matching the identity panels' conventions.
 */
export function ResourceGate<T>({
  resource,
  loading,
  signInTitle = "برای مشاهده‌ی این بخش وارد شوید",
  signInDescription = "اطلاعات حساب شما فقط پس از ورود نمایش داده می‌شود.",
  signInIcon,
  errorMessage = "دریافت اطلاعات ناموفق بود.",
  children,
}: {
  resource: AppResource<T>;
  /** Custom loading placeholder (defaults to a single skeleton card). */
  loading?: React.ReactNode;
  signInTitle?: string;
  signInDescription?: string;
  signInIcon?: React.ReactNode;
  errorMessage?: string;
  children: (data: T, reload: () => void) => React.ReactNode;
}) {
  if (resource.status === "loading") {
    return (
      <div className="space-y-3 px-4 py-4">{loading ?? <SkeletonCard lines={3} />}</div>
    );
  }

  if (resource.status === "unauthenticated") {
    return (
      <div className="px-4 py-6">
        <EmptyState
          icon={signInIcon ?? <IconUser size={30} />}
          title={signInTitle}
          description={signInDescription}
          ctaHref="/app/login"
          ctaLabel="ورود به صندوقچه"
        />
      </div>
    );
  }

  if (resource.status === "error") {
    return (
      <div className="px-4 py-6">
        <ErrorState
          message={errorMessage}
          onRetry={
            <Button variant="soft" size="sm" onClick={resource.reload}>
              تلاش دوباره
            </Button>
          }
        />
      </div>
    );
  }

  return <>{children(resource.data, resource.reload)}</>;
}
