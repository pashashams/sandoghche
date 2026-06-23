import type {
  BankAccountView,
  DeviceSessionView,
  KycStatusView,
  OtpRequestResult,
  ProfileView,
  VerifyResult,
} from "./identityTypes";

/**
 * The identity backend the BFF talks to. Two implementations:
 *  - mock (in-process)  — P4 dev default; lets the app run with no live Frappe.
 *  - frappe (HTTP)      — the real boundary; server-only FRAPPE_BASE_URL + token.
 * Selection is by env so the frontend contract never changes (docs 006).
 */

export class BackendError extends Error {
  constructor(
    public code: string,
    public field: string | null = null,
  ) {
    super(code);
    this.name = "BackendError";
  }
}

export interface AddBankInput {
  iban: string;
  card_number?: string;
  account_holder_name?: string;
  bank_name?: string;
}

export interface RequestMeta {
  ip: string;
  userAgent?: string;
  deviceFingerprint?: string;
}

export interface IdentityBackend {
  requestOtp(mobile: string, meta: RequestMeta): Promise<OtpRequestResult>;
  verifyOtp(mobile: string, code: string, meta: RequestMeta): Promise<VerifyResult>;
  getProfile(actor: string): Promise<ProfileView>;
  updateProfile(
    actor: string,
    fields: { full_name?: string; email?: string },
  ): Promise<ProfileView>;
  getKycStatus(actor: string): Promise<KycStatusView>;
  submitKyc(actor: string, nationalId: string, meta: RequestMeta): Promise<KycStatusView>;
  addBank(actor: string, input: AddBankInput, meta: RequestMeta): Promise<BankAccountView>;
  verifyBank(actor: string, bankAccount: string, meta: RequestMeta): Promise<BankAccountView>;
  listBanks(actor: string): Promise<BankAccountView[]>;
  listSessions(actor: string, currentSession: string): Promise<DeviceSessionView[]>;
  revokeSession(actor: string, sessionId: string, meta: RequestMeta): Promise<void>;
  revokeAllSessions(
    actor: string,
    exceptSession: string,
    meta: RequestMeta,
  ): Promise<{ count: number }>;
  logout(actor: string, sessionId: string): Promise<void>;
}

let cached: IdentityBackend | null = null;

/** Choose the backend. Frappe only when explicitly enabled AND configured. */
export async function getIdentityBackend(): Promise<IdentityBackend> {
  if (cached) return cached;
  const useFrappe =
    process.env.IDENTITY_BACKEND === "frappe" && !!process.env.FRAPPE_BASE_URL;
  if (useFrappe) {
    const mod = await import("./frappeIdentityBackend");
    cached = mod.frappeIdentityBackend;
  } else {
    const mod = await import("./mockIdentityBackend");
    cached = mod.mockIdentityBackend;
  }
  return cached;
}

export function identityModeLabel(): "frappe" | "mock" {
  return process.env.IDENTITY_BACKEND === "frappe" && !!process.env.FRAPPE_BASE_URL
    ? "frappe"
    : "mock";
}
