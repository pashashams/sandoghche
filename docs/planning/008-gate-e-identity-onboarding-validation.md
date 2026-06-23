# Planning 008 — Gate E (`IDENTITY_ONBOARDING_READY`) Validation

> ارث‌بری از [Foundation Contract v1.1](../architecture/000-foundation-contract-v1.1.md) و
> [phase plan](000-phase-plan.md) (ردیف P4). این سند **گزارش اعتبارسنجی** پایان P4 است:
> هویت/onboarding (OTP، KYC، Customer Profile، Bank Account، Device Session) + مرز BFF
> واقعی Browser→Next.js→Frappe، با **آداپتورهای provider فقط mock/sandbox** و **بدون حرکت پول**.
> مرتبط: [005-security-risk-compliance](../architecture/005-security-risk-compliance.md)،
> [006-api-boundary-bff](../architecture/006-api-boundary-bff.md)،
> [001-user-journeys](../product/001-user-journeys.md).

## 0) محدوده‌ی P4 (مطابق phase plan)

> **Deliverables:** OTP + Customer Profile + KYC(Shahkar stub) + Bank Account + Device Session.
> **DoD/Gate:** `IDENTITY_READY`.
> **تست‌ها:** OTP rate-limit، adapter swap، KYC immutability، session security.
> **عمداً انجام‌نمی‌شود:** حرکت پول، provider production.

دادهٔ مالی (wallet/price/trade) **همچنان mock** است؛ فقط حالت هویت/KYC/پروفایل/بانک از مرز BFF می‌آید.

## 1) تصمیم‌های معماری

- **ذخیره‌ی OTP در `frappe.cache` (Redis):** کد ۶ رقمی، TTL ~۱۲۰s، یک‌بارمصرف، **hash‌شده** (HMAC)،
  بدون DocType جدید (schema منجمد می‌ماند). rate-limit per (mobile, ip) + cooldown ارسال مجدد.
- **مشتق‌بودن `kyc_tier` (RRF-24، Virtual):** `TIER_0` (ثبت‌نام) → `TIER_1` (`kyc_status=VERIFIED`؛
  mobile ذاتاً verified چون حساب فقط با OTP ساخته می‌شود) → `TIER_2` (TIER_1 + حساب بانکی VERIFIED).
  `risk_level` نیز مشتق (LOW؛ BLOCKED اگر SUSPENDED). هیچ‌گاه persist نمی‌شود.
- **scope با actor (RRF-19):** هر سرویس فقط روی `Customer Profile` خودِ actor کار می‌کند؛ API
  مقدار actor را از هدر `X-Sandoghche-Actor` (که BFF می‌گذارد) می‌خواند. User Permission فریپ اعمال نمی‌شود.
- **منطق در Service Layer، API نازک:** متدهای whitelisted فقط ورودی را parse و سرویس را صدا می‌زنند و
  envelope canonical برمی‌گردانند؛ هیچ traceback خام به بیرون نمی‌رود.
- **BFF با دو backend:** اینترفیس `IdentityBackend` با پیاده‌سازی **mock درون‌پردازشی** (پیش‌فرض dev P4؛
  اجرای کامل اپ بدون Frappe زنده) و **frappe (HTTP)** (مرز واقعی، `FRAPPE_BASE_URL` فقط server-side).
  انتخاب با env؛ قرارداد فرانت ثابت می‌ماند.
- **نشست dev:** کوکی `httpOnly`+`SameSite` اپک → store سمت‌سرور؛ CSRF double-submit روی هر mutation؛
  rate-limit سبک حافظه‌ای جلوی OTP. (در prod با Redis جایگزین می‌شود — P9.)

## 2) Backend — Service Layer (L2) ساخته‌شده

`services/identity_constants.py`، `services/otp_service.py`، `services/identity_service.py`،
`services/kyc_service.py`، `services/bank_account_service.py`، `services/device_session_service.py`،
`services/audit_service.py` (Audit Log immutable، I-15)، `services/providers/{__init__,otp_provider,
kyc_provider,bank_verification_provider}.py`. توسعه: `services/exceptions.py` (IdentityError/OtpError/
PermissionScopeError/ProviderError با `code` canonical).

## 3) Backend — API Layer (L3) whitelisted (نازک)

`api/_envelope.py` (envelope + error-map فارسی + actor از هدر) و:
`api/auth.py` (`request_otp`,`verify_otp`,`logout`)، `api/profile.py` (`get_me`,`update_me`)،
`api/kyc.py` (`submit_kyc`,`get_status`)، `api/bank.py` (`add`,`verify`,`list_accounts`)،
`api/device.py` (`list_sessions`,`revoke`,`revoke_all`).

## 4) Provider abstraction (mock/sandbox فقط — اصل ۸)

- `MockOtpProvider`: بدون SMS واقعی؛ فقط provider_ref.
- `MockKycProvider`: قاعده‌ی قطعی — `0000000000`→FAIL، `1111111111`→PENDING_REVIEW، بقیه→PASS.
- `MockBankVerificationProvider`: IBAN با چهار رقم آخرِ `0000` → ردشده، بقیه → تأیید (قاعده در IBAN رقمی قابل‌بیان). PAN کامل ذخیره نمی‌شود.

سوییچ provider فقط با `System Config` (پیش‌فرض MOCK)؛ آداپتور production در P4 وجود ندارد.

## 5) BFF — route handlerها (`apps/frontend`)

`/api/auth/otp/request`، `/api/auth/otp/verify`، `/api/auth/session`، `/api/auth/logout`،
`/api/profile/me`، `/api/profile/update`، `/api/kyc/status`، `/api/kyc/submit`،
`/api/bank-accounts` (GET/POST)، `/api/bank-accounts/verify`، `/api/device-sessions` (GET/POST).
زیرساخت: `lib/bff/{session,rateLimit,routeHelpers,identityBackend,mockIdentityBackend,
frappeIdentityBackend,identityTypes}.ts` + توسعه‌ی `frappeClient.ts` (callMethod server-only) و
`apiClient.ts` (bffPost + خواندن CSRF).

## 6) صفحات فرانت متصل‌به‌BFF

- `/app/login` (جدید): جریان OTP دو-مرحله‌ای → باز شدن نشست → بازگشت به home.
- `/app/kyc`: وضعیت + ارسال کد ملی (mock Shahkar) → ارتقاء tier.
- `/app/profile`: پروفایل masked + ویرایش نام/ایمیل + افزودن/تأیید حساب بانکی + خروج.
- `/app/security`: فهرست Device Session + خروج تک‌دستگاه/همه.
- داشبورد: chip احراز هویت **session-aware** (ورود/وضعیت واقعی) با fallback؛ دادهٔ مالی mock.

## 7) امنیت

- **عدم leak:** صفر occurrence «FRAPPE»/secret در `.next/static`؛ `FRAPPE_BASE_URL`/token فقط server-side.
- **CSRF:** double-submit؛ mutation بدون توکن → `CSRF_INVALID` (اثبات در smoke).
- **rate-limit:** OTP per (mobile,ip) در BFF + سرویس.
- **masking/privacy:** موبایل/کدملی/شبا masked؛ کارت فقط ۶+۴؛ IP و device fingerprint **هش‌شده**؛
  بدون انگشت‌نگاری تهاجمی؛ هیچ secret در `.env.example` (فقط placeholder).
- **پیام‌ها فارسی:** نگاشت کد→فارسی (Foundation G + کدهای هویت)؛ traceback خام هرگز نمایش داده نمی‌شود.

## 8) دستورها و نتایج (Quality Gates)

### Frontend

| دستور | نتیجه |
|---|---|
| `npm run typecheck` (`tsc --noEmit`) | ✅ بدون خطا |
| `npm run lint` (`next lint`) | ✅ بدون خطا/اخطار |
| `npm run build` (`next build`) | ✅ Compiled successfully؛ ۱۷ route |
| **leak `FRAPPE_*` در bundle** | ✅ صفر occurrence در `.next/static` |
| **BFF smoke (e2e، `next start`)** | ✅ **۱۴/۱۴** — OTP request(dev_code)→verify(session+CSRF)→profile masked→CSRF reject→KYC TIER_1→bank add→verify TIER_2→device session→logout→unauthenticated |

### Backend (Frappe v15، MariaDB واقعی، در کانتینر ایزولهٔ `sandoghche_verify`)

| مرحله | نتیجه |
|---|---|
| `py_compile` همه‌ی ۲۴ فایل | ✅ |
| `bench init` (v15، Python 3.12) + `new-site` + `install-app` + `migrate` | ✅ (patchهای P2: `add_ledger_indexes` + `add_immutability_triggers` اجرا شدند) |
| `bench --site test.site run-tests --app sandoghche_core` | ✅ **`Ran 61 tests … OK`** (۶ ماژول هویت P4 + ۲۲ تست invariant P2 رگرسیون سبز) |

پوشش تست (services/tests): `test_otp_service` (happy/wrong/expired/replay/lockout/cooldown/rate-limit/
mobile-validation)، `test_identity_service` (register-or-login/mask/tier/update/scope)،
`test_kyc_service` (PASS/FAIL/PENDING/already-verified/idempotency/nid-validation/scope)،
`test_bank_account_service` (add+PAN-mask/verify±/tier-2/iban-validation/scope)،
`test_device_session_service` (create/list/revoke/revoke-all/metadata-hash/scope)،
`test_permissions_identity` (RRF-19 cross-customer denial) — به‌علاوه‌ی ۲۲ تست invariant P2 (regression).

> اجرای backend در محیط ایزولهٔ Docker (پروژهٔ `sandoghche_verify`: mariadb 11.8 + redis + frappe/bench)
> انجام و پس از موفقیت **به‌طور کامل teardown** شد (containers + volumes + network). هیچ محیط دیگری دست‌نخورده ماند.

## 9) تأییدها

1. **فقط محدوده‌ی P4:** هویت/OTP/KYC/Profile/Bank/Device Session.
2. **هیچ feature از P5–P8 پیاده نشد:** بدون deposit/withdrawal runtime، PSP، price engine،
   buy/sell، Trade Order settlement، داشبورد مالی ادمین، وب‌سایت عمومی.
3. **هیچ حرکت پول واقعی نیست.**
4. **هیچ ledger mutation از مسیر کاربر نیست:** سرویس‌های هویت هیچ‌گاه `ledger_service` را صدا نمی‌زنند؛
   دادهٔ مالی فرانت mock می‌ماند.
5. **provider واقعی نیست:** SMS/KYC/bank همگی mock؛ سوییچ فقط با config.
6. **بدون secret/`.env.local`:** `.env.example` فقط placeholder.
7. **بدون تغییر مخرب schema P1 / لجر P2:** فقط افزودن service/api/test + `apps/frontend/**` + این سند.

## 10) نتیجه‌ی Gate

**Gate E / `IDENTITY_ONBOARDING_READY` — ✅ احراز شد.**

بنیان هویت و onboarding (OTP، Customer Profile، KYC mock-Shahkar، Bank Account، Device Session) روی
Service Layer + API نازک + مرز BFF واقعی ساخته و سبز شد: backend روی Frappe v15 + MariaDB واقعی
**۶۱ تست (OK)**، frontend با typecheck/lint/build سبز + **۱۴/۱۴ smoke سرتاسری**، بدون leak `FRAPPE_*`
در bundle. دادهٔ مالی mock ماند، هیچ حرکت پول/ledger mutation از مسیر کاربر رخ نداد، و محیط Docker
موقت پس از موفقیت کاملاً teardown شد. آماده برای **P5** (Rial Wallet + PSP + Withdrawal + Reconciliation کامل).
