import { BackendError, type AddBankInput, type IdentityBackend } from "./identityBackend";
import type {
  BankAccountView,
  DeviceSessionView,
  KycStatusView,
  OtpRequestResult,
  ProfileView,
  VerifyResult,
} from "./identityTypes";
import type { KycStatusValue, KycTier } from "@/lib/types";

/**
 * In-process sandbox identity backend (P4 dev default). Mirrors the Frappe
 * Service Layer's rules — register-or-login, KYC (mock Shahkar), bank verify
 * (mock), device sessions, tier derivation, masking — so the frontend runs end
 * to end with no live backend. State is per-process and resets on restart.
 *
 * No financial state lives here; wallet/price/orders stay P3-mock elsewhere.
 */

interface Customer {
  id: string;
  full_name: string;
  mobile: string;
  national_id: string | null;
  email: string | null;
  kyc_status: KycStatusValue;
  registered_on: string;
}
interface Bank {
  name: string;
  customer: string;
  bank_name: string | null;
  iban: string;
  card_masked: string | null;
  account_holder_name: string | null;
  status: "PENDING" | "VERIFIED" | "REJECTED" | "SUSPENDED";
  verified_on: string | null;
}
interface Session {
  name: string;
  customer: string;
  user_agent: string | null;
  status: "ACTIVE" | "EXPIRED" | "REVOKED";
  last_seen_at: string;
  expires_at: string;
}
interface OtpEntry {
  code: string;
  attempts: number;
  expiresAt: number;
  cooldownUntil: number;
}

const customers = new Map<string, Customer>();
const byMobile = new Map<string, string>();
const banks = new Map<string, Bank>();
const sessions = new Map<string, Session>();
const otps = new Map<string, OtpEntry>();
const kycKeys = new Set<string>();
let seq = 0;

const OTP_TTL = 120_000;
const OTP_COOLDOWN = 60_000;
const OTP_MAX_ATTEMPTS = 5;

const MOBILE_RE = /^09\d{9}$/;
const NID_RE = /^\d{10}$/;
const IBAN_RE = /^IR\d{24}$/;

function normalizeMobile(mobile: string): string {
  let m = String(mobile ?? "").trim();
  m = m.replace(/^(\+98|0098|98)/, "0");
  if (!m.startsWith("0") && m.length === 10) m = "0" + m;
  if (!MOBILE_RE.test(m)) throw new BackendError("MOBILE_INVALID");
  return m;
}

function maskMobile(m: string): string {
  return m.length < 7 ? m : m.slice(0, 4) + "•••" + m.slice(-4);
}
function maskNationalId(nid: string | null): string | null {
  if (!nid) return null;
  return "•".repeat(Math.max(0, nid.length - 3)) + nid.slice(-3);
}
function maskIban(iban: string): string {
  return iban.length < 8 ? iban : iban.slice(0, 2) + "••••••••••••••••" + iban.slice(-4);
}
function maskCard(card?: string): string | null {
  const d = (card ?? "").replace(/\D/g, "");
  if (d.length < 10) return null;
  return d.slice(0, 6) + "••••••" + d.slice(-4);
}

function deriveTier(c: Customer): KycTier {
  if (c.kyc_status !== "VERIFIED") return "T0" as KycTier;
  const hasBank = [...banks.values()].some(
    (b) => b.customer === c.id && b.status === "VERIFIED",
  );
  return (hasBank ? "T2" : "T1") as KycTier;
}

// Service tiers are TIER_0/1/2; the frontend KycTier is T0/T1/T2.
function tierToFront(t: KycTier): KycTier {
  return t;
}

function profileView(c: Customer): ProfileView {
  return {
    customer: c.id,
    full_name: c.full_name,
    mobile_masked: maskMobile(c.mobile),
    national_id_masked: maskNationalId(c.national_id),
    email: c.email,
    kyc_status: c.kyc_status,
    kyc_tier: tierToFront(deriveTier(c)),
    risk_level: c.kyc_status === "SUSPENDED" ? "BLOCKED" : "LOW",
    is_active: true,
    registered_on: c.registered_on,
  };
}

function kycView(c: Customer): KycStatusView {
  return { kyc_status: c.kyc_status, kyc_tier: tierToFront(deriveTier(c)), last_verification: null };
}

function requireCustomer(actor: string): Customer {
  const c = customers.get(actor);
  if (!c) throw new BackendError("UNAUTHENTICATED");
  return c;
}

function nowIso(): string {
  return new Date().toISOString();
}

function getOrCreate(mobile: string): Customer {
  const existing = byMobile.get(mobile);
  if (existing) return customers.get(existing)!;
  const id = `MOCK-CUST-${String(++seq).padStart(5, "0")}`;
  const c: Customer = {
    id,
    full_name: "کاربر صندوقچه",
    mobile,
    national_id: null,
    email: null,
    kyc_status: "UNVERIFIED",
    registered_on: nowIso(),
  };
  customers.set(id, c);
  byMobile.set(mobile, id);
  return c;
}

export const mockIdentityBackend: IdentityBackend = {
  async requestOtp(mobile): Promise<OtpRequestResult> {
    const m = normalizeMobile(mobile);
    const now = Date.now();
    const prev = otps.get(m);
    if (prev && prev.cooldownUntil > now) throw new BackendError("OTP_COOLDOWN");
    const code = String(Math.floor(100000 + Math.abs((now ^ (seq + 1)) % 900000)));
    otps.set(m, { code, attempts: 0, expiresAt: now + OTP_TTL, cooldownUntil: now + OTP_COOLDOWN });
    return { mobile: m, expires_in: OTP_TTL / 1000, dev_code: code };
  },

  async verifyOtp(mobile, code, meta): Promise<VerifyResult> {
    const m = normalizeMobile(mobile);
    const entry = otps.get(m);
    if (!entry || entry.expiresAt < Date.now()) throw new BackendError("OTP_EXPIRED");
    entry.attempts += 1;
    if (entry.attempts > OTP_MAX_ATTEMPTS) {
      otps.delete(m);
      throw new BackendError("OTP_TOO_MANY");
    }
    if (String(code ?? "").trim() !== entry.code) throw new BackendError("OTP_INVALID");
    otps.delete(m);

    const customer = getOrCreate(m);
    const sessionId = `MOCK-DSN-${String(++seq).padStart(5, "0")}`;
    sessions.set(sessionId, {
      name: sessionId,
      customer: customer.id,
      user_agent: meta.userAgent ?? null,
      status: "ACTIVE",
      last_seen_at: nowIso(),
      expires_at: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30).toISOString(),
    });
    return {
      customer: customer.id,
      session_id: sessionId,
      profile: profileView(customer),
      kyc: kycView(customer),
    };
  },

  async getProfile(actor): Promise<ProfileView> {
    return profileView(requireCustomer(actor));
  },

  async updateProfile(actor, fields): Promise<ProfileView> {
    const c = requireCustomer(actor);
    if (fields.full_name != null) c.full_name = fields.full_name;
    if (fields.email != null) c.email = fields.email;
    return profileView(c);
  },

  async getKycStatus(actor): Promise<KycStatusView> {
    return kycView(requireCustomer(actor));
  },

  async submitKyc(actor, nationalId): Promise<KycStatusView> {
    const c = requireCustomer(actor);
    const nid = String(nationalId ?? "").trim();
    if (!NID_RE.test(nid)) throw new BackendError("NATIONAL_ID_INVALID");
    if (c.kyc_status === "VERIFIED") throw new BackendError("KYC_ALREADY_VERIFIED");
    const key = `${c.id}:${nid}`;
    if (kycKeys.has(key)) return kycView(c);
    kycKeys.add(key);
    if (nid === "0000000000") c.kyc_status = "REJECTED";
    else if (nid === "1111111111") c.kyc_status = "PENDING";
    else {
      c.kyc_status = "VERIFIED";
      c.national_id = nid;
    }
    return kycView(c);
  },

  async addBank(actor, input: AddBankInput): Promise<BankAccountView> {
    const c = requireCustomer(actor);
    const iban = (input.iban ?? "").replace(/\s/g, "").toUpperCase();
    if (!IBAN_RE.test(iban)) throw new BackendError("IBAN_INVALID");
    const name = `MOCK-BANK-${String(++seq).padStart(5, "0")}`;
    const bank: Bank = {
      name,
      customer: c.id,
      bank_name: input.bank_name ?? null,
      iban,
      card_masked: maskCard(input.card_number),
      account_holder_name: input.account_holder_name ?? null,
      status: "PENDING",
      verified_on: null,
    };
    banks.set(name, bank);
    return bankView(bank);
  },

  async verifyBank(actor, bankAccount): Promise<BankAccountView> {
    const c = requireCustomer(actor);
    const bank = banks.get(bankAccount);
    if (!bank) throw new BackendError("NOT_FOUND");
    if (bank.customer !== c.id) throw new BackendError("FORBIDDEN");
    if (bank.status === "VERIFIED") return bankView(bank);
    if (bank.iban.endsWith("0000")) {
      // Mirrors the backend mock provider rule (IBAN ending 0000 → rejected).
      bank.status = "REJECTED";
      throw new BackendError("BANK_VERIFY_FAILED");
    }
    bank.status = "VERIFIED";
    bank.verified_on = nowIso();
    return bankView(bank);
  },

  async listBanks(actor): Promise<BankAccountView[]> {
    const c = requireCustomer(actor);
    return [...banks.values()].filter((b) => b.customer === c.id).map(bankView);
  },

  async listSessions(actor, currentSession): Promise<DeviceSessionView[]> {
    const c = requireCustomer(actor);
    return [...sessions.values()]
      .filter((s) => s.customer === c.id)
      .map((s) => ({
        name: s.name,
        user_agent: s.user_agent,
        status: s.status,
        last_seen_at: s.last_seen_at,
        expires_at: s.expires_at,
        is_current: s.name === currentSession,
      }));
  },

  async revokeSession(actor, sessionId): Promise<void> {
    const c = requireCustomer(actor);
    const s = sessions.get(sessionId);
    if (!s) throw new BackendError("NOT_FOUND");
    if (s.customer !== c.id) throw new BackendError("FORBIDDEN");
    s.status = "REVOKED";
  },

  async revokeAllSessions(actor, exceptSession): Promise<{ count: number }> {
    const c = requireCustomer(actor);
    let count = 0;
    for (const s of sessions.values()) {
      if (s.customer === c.id && s.status === "ACTIVE" && s.name !== exceptSession) {
        s.status = "REVOKED";
        count += 1;
      }
    }
    return { count };
  },

  async logout(actor, sessionId): Promise<void> {
    const s = sessions.get(sessionId);
    if (s && s.customer === actor) s.status = "REVOKED";
  },
};

function bankView(b: Bank): BankAccountView {
  return {
    name: b.name,
    bank_name: b.bank_name,
    iban_masked: maskIban(b.iban),
    card_masked: b.card_masked,
    account_holder_name: b.account_holder_name,
    status: b.status,
    is_default: false,
    verified_on: b.verified_on,
  };
}
