# 005 — Security / Risk / Compliance

> ارث‌بری از [Foundation Contract v1.1](000-foundation-contract-v1.1.md). همه‌ی منطق حساس در Service Layer (پیش‌شرط transition)، نه controller. هر اثر مالی فقط از دو ledger immutable.

## 1) KYC مرحله‌ای (۳ tier MVP — RRF-24)

`KYC Verification` = نتیجه‌ی هر تلاش (immutable per attempt). `kyc_tier` روی Customer Profile = **Virtual derived read-only** (set توسط service؛ هرگز دستی). `kyc_status` ∈ {UNVERIFIED, PENDING, VERIFIED, REJECTED, SUSPENDED}.

| Tier | شرط | قابلیت | سقف نمونه (پارامتری در `System Config`) |
|---|---|---|---|
| `TIER_0` | ثبت‌نام | فقط مشاهده | ۰ |
| `TIER_1` | `mobile_verified` (OTP) + Shahkar (تطبیق موبایل↔ملی) | شارژ/خرید/فروش | شارژ ۵۰۰M، معامله ۱B ریال (نمونه) |
| `TIER_2` | TIER_1 + `Bank Account` VERIFIED | + برداشت | برداشت روزانه/ماهانه پارامتری |

`TIER_3` (liveness/مدارک) = **later**. اعداد نمونه‌اند؛ مقادیر نهایی در `planning/002-open-questions.md`.

**قواعد سقف:** روی `amount_rial` integer؛ «مصرف سقف» از **SUM(ledger)** در پنجره (helper canonical `signed_to_magnitude(entry_type)`)، نه شمارنده‌ی مستقل. شامل CONFIRMED-فعال (RRF-25). چک = پیش‌شرط transition: BUY/SELL در `confirm`+`settle`، DEPOSIT در `callback_ok`، WITHDRAWAL در `request`/`approve`/`dispatch`. نقض → transition رد (نه ledger ناقص).

## 2) Provider Abstraction (pluggable — اصل ۸)

interfaceها در Service Layer (نه DocType)؛ انتخاب از `System Config`:
- `KYCProvider` (آداپتور `REF_SHAHKAR`): `verify_mobile_ownership`, `verify_identity`, `verify_liveness`.
- `BankVerificationProvider` (آداپتور `REF_BANK_VERIFY` سبک Finnotech): `verify_card_ownership`, `verify_iban_ownership`, `resolve_card_to_iban`.
- `PaymentGatewayProvider` (آداپتور `REF_PSP` = Zarinpal): `request_payment`, `verify_payment`, `refund`.

قواعد: هر فراخوانی → رکورد با `provider_ref` (audit + idempotent)؛ خطای provider به فارسی ترجمه (raw در `result_reason` برای audit)؛ timeout → `PENDING_REVIEW`/`PENDING` (نه FAILED قطعی)؛ سوییچ provider فقط با config، بدون تغییر state machine/ledger.

`Bank Account`: `iban`(masked نمایش), `card_pan_masked` (فقط ۶+۴ رقم؛ **PAN کامل ذخیره نمی‌شود**), `status`(PENDING/VERIFIED/REJECTED/DISABLED), `verified_by_provider`, `provider_ref`. برداشت فقط به VERIFIED متعلق به همان customer (پیش‌شرط `approve`).

## 3) OTP / Session / 2FA

- ورود فقط **OTP موبایل** (BFF متولی؛ `FRAPPE_BASE_URL` leak نمی‌شود).
- Session: cookie `HttpOnly`+`Secure`+`SameSite`، CSRF token هر mutation، rotation پس از login، idle + absolute TTL. OTP: کد ۶ رقمی، TTL ~۲د، یک‌بارمصرف، rate-limit (۵/۱۰د per mobile+IP، cooldown صعودی).
- `Device Session` (RRF-09 catalog): `device_fingerprint`(hashed), `ip_hash`, `user_agent`, `status`(ACTIVE/REVOKED/EXPIRED), `last_seen_at`, `is_trusted`. دستگاه جدید برای عملیات حساس → 2FA + Risk Flag سبک.
- **2FA (step-up)** برای: برداشت، تغییر/افزودن Bank Account، تغییر موبایل، خروج همه. MVP = OTP دوم روی موبایل verified با کلید عملیات یکتا (ضد replay)؛ هر step-up یک Audit Log.

## 4) Fraud / Risk Flag + Maker-Checker (RRF-23)

`Risk Flag`: `customer`, `reference_doctype`/`reference_name`, `flag_type`{AML,FRAUD,VELOCITY,AMOUNT_SPIKE,NEW_DEVICE,IBAN_MISMATCH,MULTI_ACCOUNT,SANCTIONS,MANUAL}, `severity`{LOW,MEDIUM,HIGH,CRITICAL}, `flag_status`{OPEN,UNDER_REVIEW,CLEARED,CONFIRMED_FRAUD}, `action_taken`{NONE,BLOCK_WITHDRAWAL,SUSPEND_ACCOUNT,REVERSE_TRADE}, `opened_by`/`reviewed_by`. state machine: `002-state-machines.md`.

Detection rules (پارامتری در System Config، از SUM(ledger)+متادیتا): velocity، amount_spike، new_device+withdrawal، iban_mismatch (CRITICAL)، multi_account.

**Maker/Checker:** برداشت پرریسک (بالای آستانه یا flag HIGH/CRITICAL) → maker (پیشنهاد) ≠ checker (تأیید نهایی)؛ enforced در Service Layer + روی F-3؛ هر تأیید/رد یک Audit Log. اثرهای مالی فقط با reversal (I-9).

## 5) Privacy / Backup / DR

- **Data minimization:** PAN کامل هرگز ذخیره نمی‌شود؛ IP/device hash؛ مدارک KYC reference به storage رمزنگاری (`evidence_ref`)؛ `national_id`/شبا encrypted-at-rest (KMS/secret store)؛ TLS in-transit.
- **Access:** فیلدهای حساس فقط با role مشخص؛ scope در Service Layer (RRF-19).
- **Backup:** MariaDB full روزانه + (رشد) binlog/PITR؛ off-site رمزنگاری؛ **آزمون restore هفتگی + invariant-check**. RPO ≤ ۲۴h (MVP)، RTO ≤ ۲h. چون balance = SUM(ledger immutable)، DR ساده: restore + reconciliation سبز.

## 6) صفحات حقوقی (RTL، نسخه‌دار، acceptance در Audit)

`/legal/terms`, `/legal/privacy`, `/legal/trading-rules` (rounding FLOOR، انجماد قیمت، نهایی‌بودن SETTLED، کارمزد جدا), `/legal/risk-disclosure`, `/legal/kyc-guide`. پذیرش الزامی هنگام ثبت‌نام و تغییر نسخه (re-consent)؛ نسخه‌ی پذیرفته‌شده در Audit Log.

## 7) جمع‌بندی سازگاری
سقف/rule از SUM(ledger) (I-2)؛ منطق در Service Layer (اصل ۲)؛ idempotency با provider_ref + idempotency_key (I-7)؛ block/fraud فقط با reversal (I-9)؛ هر عملیات حساس یک Audit Log (I-15)؛ providers pluggable (اصل ۸).
