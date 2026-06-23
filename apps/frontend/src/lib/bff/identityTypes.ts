import type { KycStatusValue, KycTier } from "@/lib/types";

/**
 * Identity/onboarding view models exchanged across the BFF boundary. These mirror
 * the masked, customer-safe shapes the Frappe Service Layer returns (docs 006 §8).
 */

export interface ProfileView {
  customer: string;
  full_name: string;
  mobile_masked: string;
  national_id_masked: string | null;
  email: string | null;
  kyc_status: KycStatusValue;
  kyc_tier: KycTier;
  risk_level: "LOW" | "MEDIUM" | "HIGH" | "BLOCKED";
  is_active: boolean;
  registered_on: string | null;
}

export interface KycStatusView {
  kyc_status: KycStatusValue;
  kyc_tier: KycTier;
  last_verification: {
    name: string;
    verification_result: "PASS" | "FAIL" | "PENDING_REVIEW";
    kyc_method: string;
    verified_on: string | null;
  } | null;
}

export type BankStatus = "PENDING" | "VERIFIED" | "REJECTED" | "SUSPENDED";

export interface BankAccountView {
  name: string;
  bank_name: string | null;
  iban_masked: string;
  card_masked: string | null;
  account_holder_name: string | null;
  status: BankStatus;
  is_default: boolean;
  verified_on: string | null;
}

export interface DeviceSessionView {
  name: string;
  user_agent: string | null;
  status: "ACTIVE" | "EXPIRED" | "REVOKED";
  last_seen_at: string | null;
  expires_at: string | null;
  is_current: boolean;
}

export interface OtpRequestResult {
  mobile: string;
  expires_in: number;
  /** Mock/dev only — surfaced so the UI can prefill in sandbox mode. */
  dev_code?: string;
}

export interface VerifyResult {
  customer: string;
  session_id: string;
  profile: ProfileView;
  kyc: KycStatusView;
}

/** The session snapshot the browser is allowed to know about. */
export interface SessionInfo {
  authenticated: boolean;
  customer: string | null;
  kyc_status: KycStatusValue | null;
  kyc_tier: KycTier | null;
  csrf_token: string | null;
}
