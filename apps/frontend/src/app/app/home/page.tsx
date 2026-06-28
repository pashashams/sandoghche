import { DashboardView } from "@/components/dashboard/DashboardView";

/**
 * Customer financial dashboard (docs/product/004-financial-dashboard-spec.md §A).
 * Phase 5: a thin server shell around the client DashboardView, which reads the
 * aggregate `DashboardData` from the BFF (real identity + financial bundle).
 */
export default function HomePage() {
  return <DashboardView />;
}
