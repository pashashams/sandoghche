import type { KycStatus, RiskFlagSummary } from "@/lib/types";
import type { KycStatusView, ProfileView } from "./identityTypes";

/**
 * Pure helpers shared by the mock and frappe app-data backends so the dashboard
 * is assembled identically regardless of source.
 */

/** Display first name from a full name (greeting). Falls back to the whole name. */
export function firstName(fullName: string): string {
  const parts = (fullName ?? "").trim().split(/\s+/);
  return parts[0] || fullName || "";
}

/** Map the masked profile risk level to the dashboard's risk summary. */
export function riskFromProfile(profile: ProfileView): RiskFlagSummary {
  const blocked = profile.risk_level === "BLOCKED";
  if (blocked) return { blocked: true, severity: "CRITICAL" };
  if (profile.risk_level === "HIGH") return { blocked: false, severity: "HIGH" };
  if (profile.risk_level === "MEDIUM") return { blocked: false, severity: "MEDIUM" };
  return { blocked: false, severity: null };
}

/** The dashboard KYC view ({status, tier}) from the identity KYC payload. */
export function kycSummary(kyc: KycStatusView): KycStatus {
  return { status: kyc.kyc_status, tier: kyc.kyc_tier };
}
