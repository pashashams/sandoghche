/**
 * Canonical Persian label maps. Every backend state has exactly one definitive
 * Persian label — «نامشخص» is forbidden (docs 004 §E, §B.3; docs 002 §9).
 * These are the single source of truth for status/type wording in the UI.
 */

import type {
  EntryType,
  KycStatusValue,
  PaymentStatus,
  QuoteStatus,
  TradeOrderStatus,
  TransactionFilter,
  TransactionStatus,
  WithdrawalStatus,
} from "@/lib/types";

export const tradeOrderStatusFa: Record<TradeOrderStatus, string> = {
  DRAFT: "پیش‌نویس",
  PRICE_LOCKED: "قیمت قفل‌شده",
  CONFIRMED: "در حال تسویه",
  SETTLED: "انجام‌شده",
  FAILED: "ناموفق",
  CANCELLED: "لغوشده",
  REVERSED: "برگشت‌خورده",
};

export const paymentStatusFa: Record<PaymentStatus, string> = {
  INITIATED: "آغازشده",
  PENDING: "در انتظار پرداخت",
  SUCCEEDED: "موفق",
  FAILED: "ناموفق",
  EXPIRED: "منقضی‌شده",
  REFUNDED: "بازگردانده‌شده",
};

export const withdrawalStatusFa: Record<WithdrawalStatus, string> = {
  REQUESTED: "ثبت‌شده",
  APPROVED: "تأییدشده",
  PROCESSING: "در حال پردازش",
  PAID: "پرداخت‌شده",
  REJECTED: "ردشده",
  FAILED: "ناموفق",
  REVERSED: "برگشت‌خورده",
};

/** Sandoghche Quote (BUY pre-invoice) status → Persian (Phase 6A). */
export const quoteStatusFa: Record<QuoteStatus, string> = {
  ACTIVE: "معتبر",
  EXPIRED: "منقضی‌شده",
  CANCELLED: "لغوشده",
  USED: "استفاده‌شده",
};

export const kycStatusFa: Record<KycStatusValue, string> = {
  UNVERIFIED: "احراز نشده",
  PENDING: "در حال بررسی",
  VERIFIED: "احرازشده",
  REJECTED: "ردشده",
  SUSPENDED: "تعلیق‌شده",
};

/** entry_type → customer-friendly Persian (docs 002 §9). */
export const entryTypeFa: Record<EntryType, string> = {
  DEPOSIT: "شارژ کیف پول",
  WITHDRAWAL: "برداشت",
  WITHDRAWAL_HOLD: "رزرو برداشت",
  TRADE_BUY_DEBIT: "پرداخت بابت خرید طلا",
  TRADE_SELL_CREDIT: "دریافت بابت فروش طلا",
  TRADE_BUY_CREDIT: "افزایش طلا (خرید)",
  TRADE_SELL_DEBIT: "کاهش طلا (فروش)",
  FEE: "کارمزد",
  REVERSAL: "اصلاح/برگشت",
  ADJUSTMENT: "اصلاح سیستمی",
};

export const transactionFilterFa: Record<TransactionFilter, string> = {
  DEPOSIT: "واریز",
  WITHDRAWAL: "برداشت",
  BUY: "خرید",
  SELL: "فروش",
  FEE: "کارمزد",
  REVERSAL: "اصلاح‌برگشتی",
  ADJUSTMENT: "تعدیل",
};

/** Normalized unified-timeline status (docs 004 §B.3). */
export const transactionStatusFa: Record<TransactionStatus, string> = {
  pending: "در انتظار",
  price_locked: "قیمت قفل‌شده",
  confirmed: "در حال تسویه",
  settled: "انجام‌شده",
  failed: "ناموفق",
  cancelled: "لغوشده",
  reversed: "برگشت‌خورده",
};

/** Tone for a status badge — maps to a semantic color, never gold. */
export type StatusTone = "credit" | "debit" | "warn" | "info" | "neutral";

export const transactionStatusTone: Record<TransactionStatus, StatusTone> = {
  pending: "warn",
  price_locked: "info",
  confirmed: "info",
  settled: "credit",
  failed: "debit",
  cancelled: "neutral",
  reversed: "debit",
};

export const paymentStatusTone: Record<PaymentStatus, StatusTone> = {
  INITIATED: "info",
  PENDING: "warn",
  SUCCEEDED: "credit",
  FAILED: "debit",
  EXPIRED: "neutral",
  REFUNDED: "info",
};

export const withdrawalStatusTone: Record<WithdrawalStatus, StatusTone> = {
  REQUESTED: "warn",
  APPROVED: "info",
  PROCESSING: "info",
  PAID: "credit",
  REJECTED: "debit",
  FAILED: "debit",
  REVERSED: "debit",
};

export const tradeOrderStatusTone: Record<TradeOrderStatus, StatusTone> = {
  DRAFT: "neutral",
  PRICE_LOCKED: "info",
  CONFIRMED: "info",
  SETTLED: "credit",
  FAILED: "debit",
  CANCELLED: "neutral",
  REVERSED: "debit",
};

/**
 * Canonical error-code → Persian message (subset; docs 006 §5, Foundation §G).
 * Raw tracebacks are never surfaced; the BFF returns these codes.
 */
export const errorCodeFa: Record<string, string> = {
  // Foundation G (financial / auth)
  KYC_TIER_REQUIRED: "برای این عملیات باید سطح احراز هویت شما کامل باشد.",
  ASSET_NOT_TRADABLE: "این دارایی در حال حاضر قابل معامله نیست.",
  RISK_BLOCKED: "به دلیل بررسی امنیتی، این عملیات موقتاً مسدود است.",
  INSUFFICIENT_ASSET_BALANCE: "موجودی طلای شما کافی نیست.",
  INSUFFICIENT_FIAT_BALANCE: "موجودی ریالی شما کافی نیست.",
  AMOUNT_OUT_OF_RANGE: "مبلغ خارج از بازه مجاز است.",
  BANK_NOT_VERIFIED: "ابتدا باید یک حساب بانکی تأییدشده ثبت کنید.",
  PAYMENT_VERIFY_FAILED: "تأیید پرداخت ناموفق بود؛ اگر مبلغی کسر شده باشد بررسی می‌شود.",
  PAYMENT_AMOUNT_MISMATCH: "مبلغ تأییدشده با مبلغ درخواستی یکی نیست؛ پرداخت برای بررسی متوقف شد.",
  PAYMENT_ALREADY_FINAL: "این پرداخت قبلاً نهایی شده است.",
  PRICE_SNAPSHOT_EXPIRED: "قیمت منقضی شد؛ دوباره استعلام بگیرید.",
  UNAUTHENTICATED: "لطفاً ابتدا وارد شوید.",
  CSRF_INVALID: "نشست شما نامعتبر است؛ صفحه را تازه کنید.",
  RATE_LIMITED: "تعداد درخواست‌ها زیاد است؛ کمی بعد دوباره تلاش کنید.",
  VALIDATION_ERROR: "اطلاعات ورودی نامعتبر است.",
  INTERNAL_ERROR: "خطای غیرمنتظره‌ای رخ داد.",
  // Identity / onboarding (P4)
  OTP_INVALID: "کد تأیید نادرست است.",
  OTP_EXPIRED: "کد تأیید منقضی شده؛ دوباره درخواست دهید.",
  OTP_TOO_MANY: "تعداد تلاش‌ها زیاد است؛ کد جدید بگیرید.",
  OTP_COOLDOWN: "کمی صبر کنید و سپس دوباره کد بخواهید.",
  MOBILE_INVALID: "شماره موبایل نامعتبر است.",
  NATIONAL_ID_INVALID: "کد ملی نامعتبر است.",
  IBAN_INVALID: "شماره شبا نامعتبر است.",
  KYC_ALREADY_VERIFIED: "احراز هویت شما قبلاً تکمیل شده است.",
  BANK_VERIFY_FAILED: "تأیید مالکیت حساب بانکی ناموفق بود.",
  NOT_FOUND: "موردی یافت نشد.",
  FORBIDDEN: "به این منبع دسترسی ندارید.",
  UNKNOWN: "خطایی رخ داد. لطفاً دوباره تلاش کنید.",
};

export function errorMessageFa(code: string): string {
  return errorCodeFa[code] ?? errorCodeFa.UNKNOWN!;
}
