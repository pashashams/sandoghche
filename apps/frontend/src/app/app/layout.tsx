import { BottomNav } from "@/components/layout/BottomNav";
import { BalanceVisibilityProvider } from "@/components/layout/BalanceVisibility";
import { ToastProvider } from "@/components/ui/Toast";
import { SessionProvider } from "@/components/session/SessionProvider";

/**
 * Customer app shell — a centered mobile app-frame (max-width 480px; docs 002
 * §1). The single breakpoint only centers the frame on larger screens; the
 * layout itself stays mobile-first. The bottom tab-bar is fixed to the frame.
 * SessionProvider exposes the BFF-backed identity/KYC gating state (P4); the
 * financial surfaces inside stay mock-only.
 */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <BalanceVisibilityProvider>
        <ToastProvider>
          <div className="flex min-h-dvh justify-center bg-page">
            <div className="relative flex min-h-dvh w-full max-w-[var(--container-frame)] flex-col bg-surface shadow-[var(--shadow-sm)]">
              <main className="flex-1 pb-28">{children}</main>
              <BottomNav />
            </div>
          </div>
        </ToastProvider>
      </BalanceVisibilityProvider>
    </SessionProvider>
  );
}
