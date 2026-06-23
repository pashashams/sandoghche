# Copyright (c) 2026, Sandoghche
# P4 Identity / onboarding constants. Aligned to Foundation Contract v1.1 and
# docs/architecture/005-security-risk-compliance.md. No financial logic here.

# ── DocTypes (Foundation A) ──────────────────────────────────────────────────
CUSTOMER_PROFILE = "Customer Profile"
KYC_VERIFICATION = "KYC Verification"
BANK_ACCOUNT = "Bank Account"
DEVICE_SESSION = "Device Session"
AUDIT_LOG = "Audit Log"

# ── KYC status (Customer Profile.kyc_status enum) ────────────────────────────
KYC_UNVERIFIED = "UNVERIFIED"
KYC_PENDING = "PENDING"
KYC_VERIFIED = "VERIFIED"
KYC_REJECTED = "REJECTED"
KYC_SUSPENDED = "SUSPENDED"

# ── KYC tier (virtual derived, RRF-24) ───────────────────────────────────────
TIER_0 = "TIER_0"  # registered — view only
TIER_1 = "TIER_1"  # mobile (OTP) + Shahkar — deposit / trade
TIER_2 = "TIER_2"  # TIER_1 + verified bank account — withdrawal

# ── Risk level (virtual derived) ─────────────────────────────────────────────
RISK_LOW = "LOW"
RISK_MEDIUM = "MEDIUM"
RISK_HIGH = "HIGH"
RISK_BLOCKED = "BLOCKED"

# ── Bank Account status ──────────────────────────────────────────────────────
BANK_PENDING = "PENDING"
BANK_VERIFIED = "VERIFIED"
BANK_REJECTED = "REJECTED"
BANK_SUSPENDED = "SUSPENDED"

# ── Device Session status ────────────────────────────────────────────────────
SESSION_ACTIVE = "ACTIVE"
SESSION_EXPIRED = "EXPIRED"
SESSION_REVOKED = "REVOKED"

# ── KYC Verification result ──────────────────────────────────────────────────
KYC_PASS = "PASS"
KYC_FAIL = "FAIL"
KYC_PENDING_REVIEW = "PENDING_REVIEW"

# ── OTP policy (docs 005 §3) ─────────────────────────────────────────────────
OTP_LENGTH = 6
OTP_TTL_SECONDS = 120           # one-time, ~2 min
OTP_MAX_VERIFY_ATTEMPTS = 5     # then the code is burned
OTP_RATE_MAX = 5                # max OTP requests per window
OTP_RATE_WINDOW_SECONDS = 600   # 10 minutes, per (mobile, ip)
OTP_RESEND_COOLDOWN_SECONDS = 60

# Redis (frappe.cache) key namespaces for the ephemeral OTP store.
OTP_CODE_KEY = "sandoghche:otp:code:{mobile}"
OTP_ATTEMPTS_KEY = "sandoghche:otp:attempts:{mobile}"
OTP_RATE_KEY = "sandoghche:otp:rate:{mobile}:{ip}"

# Device Session lifetime.
SESSION_TTL_SECONDS = 60 * 60 * 24 * 30  # 30 days absolute

# ── Idempotency key templates (Foundation E) ─────────────────────────────────
KYC_KEY = "KYC:{customer}:{national_id}"
BANK_VERIFY_KEY = "BANK_VERIFY:{bank_account}"

# ── Identity error codes → Persian (extends Foundation G) ────────────────────
# Canonical Foundation G codes (UNAUTHENTICATED, KYC_TIER_REQUIRED, …) are mapped
# in the BFF; these are the identity-flow specific additions.
ERR_OTP_INVALID = "OTP_INVALID"
ERR_OTP_EXPIRED = "OTP_EXPIRED"
ERR_OTP_TOO_MANY = "OTP_TOO_MANY"
ERR_OTP_COOLDOWN = "OTP_COOLDOWN"
ERR_MOBILE_INVALID = "MOBILE_INVALID"
ERR_NATIONAL_ID_INVALID = "NATIONAL_ID_INVALID"
ERR_IBAN_INVALID = "IBAN_INVALID"
ERR_KYC_ALREADY_VERIFIED = "KYC_ALREADY_VERIFIED"
ERR_BANK_VERIFY_FAILED = "BANK_VERIFY_FAILED"
ERR_NOT_FOUND = "NOT_FOUND"
ERR_FORBIDDEN = "FORBIDDEN"

IDENTITY_ERROR_FA = {
    ERR_OTP_INVALID: "کد تأیید نادرست است.",
    ERR_OTP_EXPIRED: "کد تأیید منقضی شده؛ دوباره درخواست دهید.",
    ERR_OTP_TOO_MANY: "تعداد تلاش‌ها زیاد است؛ کد جدید بگیرید.",
    ERR_OTP_COOLDOWN: "کمی صبر کنید و سپس دوباره کد بخواهید.",
    ERR_MOBILE_INVALID: "شماره موبایل نامعتبر است.",
    ERR_NATIONAL_ID_INVALID: "کد ملی نامعتبر است.",
    ERR_IBAN_INVALID: "شماره شبا نامعتبر است.",
    ERR_KYC_ALREADY_VERIFIED: "احراز هویت شما قبلاً تکمیل شده است.",
    ERR_BANK_VERIFY_FAILED: "تأیید مالکیت حساب بانکی ناموفق بود.",
    ERR_NOT_FOUND: "موردی یافت نشد.",
    ERR_FORBIDDEN: "به این منبع دسترسی ندارید.",
}
