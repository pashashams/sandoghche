import { callMethod } from "./frappeClient";
import { BackendError, type AddBankInput, type IdentityBackend } from "./identityBackend";
import type {
  BankAccountView,
  DeviceSessionView,
  KycStatusView,
  OtpRequestResult,
  ProfileView,
  VerifyResult,
} from "./identityTypes";

/**
 * Frappe-backed identity backend (the real boundary). Calls whitelisted methods
 * via the server-only client and unwraps the canonical envelope. Used only when
 * IDENTITY_BACKEND=frappe and FRAPPE_BASE_URL is configured.
 */

interface Envelope<T> {
  ok: boolean;
  data?: T;
  error?: { code: string; message: string; field: string | null };
}

function unwrap<T>(env: Envelope<T>): T {
  if (env && env.ok) return env.data as T;
  const code = env?.error?.code ?? "INTERNAL_ERROR";
  throw new BackendError(code, env?.error?.field ?? null);
}

const M = "sandoghche_core.api";

export const frappeIdentityBackend: IdentityBackend = {
  async requestOtp(mobile, meta): Promise<OtpRequestResult> {
    return unwrap(await callMethod<Envelope<OtpRequestResult>>(`${M}.auth.request_otp`, { mobile }, { ip: meta.ip }));
  },
  async verifyOtp(mobile, code, meta): Promise<VerifyResult> {
    return unwrap(
      await callMethod<Envelope<VerifyResult>>(
        `${M}.auth.verify_otp`,
        { mobile, code, user_agent: meta.userAgent, device_fingerprint: meta.deviceFingerprint },
        { ip: meta.ip },
      ),
    );
  },
  async getProfile(actor): Promise<ProfileView> {
    return unwrap(await callMethod<Envelope<ProfileView>>(`${M}.profile.get_me`, {}, { actor }));
  },
  async updateProfile(actor, fields): Promise<ProfileView> {
    return unwrap(await callMethod<Envelope<ProfileView>>(`${M}.profile.update_me`, fields, { actor }));
  },
  async getKycStatus(actor): Promise<KycStatusView> {
    return unwrap(await callMethod<Envelope<KycStatusView>>(`${M}.kyc.get_status`, {}, { actor }));
  },
  async submitKyc(actor, nationalId, meta): Promise<KycStatusView> {
    return unwrap(
      await callMethod<Envelope<KycStatusView>>(`${M}.kyc.submit_kyc`, { national_id: nationalId }, { actor, ip: meta.ip }),
    );
  },
  async addBank(actor, input: AddBankInput, meta): Promise<BankAccountView> {
    return unwrap(await callMethod<Envelope<BankAccountView>>(`${M}.bank.add`, { ...input }, { actor, ip: meta.ip }));
  },
  async verifyBank(actor, bankAccount, meta): Promise<BankAccountView> {
    return unwrap(
      await callMethod<Envelope<BankAccountView>>(`${M}.bank.verify`, { bank_account: bankAccount }, { actor, ip: meta.ip }),
    );
  },
  async listBanks(actor): Promise<BankAccountView[]> {
    return unwrap(await callMethod<Envelope<BankAccountView[]>>(`${M}.bank.list_accounts`, {}, { actor }));
  },
  async listSessions(actor, currentSession): Promise<DeviceSessionView[]> {
    return unwrap(
      await callMethod<Envelope<DeviceSessionView[]>>(`${M}.device.list_sessions`, { current_session: currentSession }, { actor }),
    );
  },
  async revokeSession(actor, sessionId, meta): Promise<void> {
    unwrap(await callMethod<Envelope<unknown>>(`${M}.device.revoke`, { session_id: sessionId }, { actor, ip: meta.ip }));
  },
  async revokeAllSessions(actor, exceptSession, meta): Promise<{ count: number }> {
    return unwrap(
      await callMethod<Envelope<{ count: number }>>(`${M}.device.revoke_all`, { except_session: exceptSession }, { actor, ip: meta.ip }),
    );
  },
  async logout(actor, sessionId): Promise<void> {
    unwrap(await callMethod<Envelope<unknown>>(`${M}.auth.logout`, { session_id: sessionId }, { actor }));
  },
};
