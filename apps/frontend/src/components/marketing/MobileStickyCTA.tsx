import Link from "next/link";
import { Cta } from "./Cta";
import { appEntry } from "@/lib/marketing/routes";

/**
 * Sticky bottom CTA for mobile only (brief: primary «شروع سرمایه‌گذاری» always
 * one tap away; «ورود» lives in the header/menu). Hidden on lg+. Footer carries
 * matching bottom padding so this never covers footer content.
 */
export function MobileStickyCTA() {
  return (
    <div
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface/95 backdrop-blur-md lg:hidden"
      style={{ paddingBottom: "max(0.625rem, env(safe-area-inset-bottom))" }}
    >
      <div className="mx-auto flex w-full max-w-6xl items-center gap-3 px-5 pt-2.5">
        <Cta
          href={appEntry("marketing_sticky_start")}
          variant="gold"
          size="lg"
          fullWidth
          className="flex-1"
        >
          شروع سرمایه‌گذاری
        </Cta>
        <Link
          href={appEntry("marketing_sticky_login")}
          className="shrink-0 px-2 py-2 text-caption font-semibold text-ink-muted hover:text-ink"
        >
          ورود
        </Link>
      </div>
    </div>
  );
}
