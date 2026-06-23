# صندوقچه — Project Documentation

> **وضعیت: پایان P3 — پوسته‌ی وب مشتری (mock-only).** Gateهای A (`ARCH_SIGNED_OFF`)،
> B (`SCHEMA_FROZEN`)، C (`LEDGER_PROVEN`) و **D (`FRONTEND_SHELL_READY`، planning/007)**
> احراز شده‌اند. backend در `apps/frappe/sandoghche_core` شامل schema (P1) + پایه‌ی لجر
> immutable با DB-trigger/Balance Lock/idempotency/reversal (P2) است. frontend در
> [`apps/frontend`](apps/frontend) یک Next.js (App Router) RTL با design system مالی،
> داشبورد `/app/home` و اسکلت BFF است — **فقط mock**، بدون اتصال واقعی Frappe/auth/PSP/ledger.
> هنوز هیچ auth/KYC/پرداخت/settlement واقعی یا Docker/deploy مجاز نیست (تا P4+).

«صندوقچه» یک پلتفرم خرید/فروش/نگهداری دارایی‌های پشتوانه‌دار (شروع با طلای آب‌شده `GOLD18`) است. معماری **ledger-first، ممیزی‌پذیر و asset-agnostic**. مدل اولیه مشابه Milli Gold اما نه یک کپی ظاهری.

## منبع واحد حقیقت (Single Source of Truth)
[`docs/architecture/000-foundation-contract-v1.1.md`](docs/architecture/000-foundation-contract-v1.1.md) — **قرارداد مرجع**. همه‌ی نام‌ها، enumها، stateها، نقش‌ها، DocTypeها، entry_typeها و invariantها از همین سند ارث‌بری می‌شوند. هر انحراف از آن یک defect است.

## نقشه‌ی مستندات

### architecture/
| فایل | موضوع |
|---|---|
| [000-foundation-contract-v1.1.md](docs/architecture/000-foundation-contract-v1.1.md) | قرارداد مرجع (canonical) + Resolved Review Findings + MVP/Later |
| [001-financial-ledger-model.md](docs/architecture/001-financial-ledger-model.md) | مدل مالی، لجرها، rounding، نمونه‌های عددی، invariantها |
| [002-state-machines.md](docs/architecture/002-state-machines.md) | F-1 Trade Order / F-2 Payment / F-3 Withdrawal / Risk Flag |
| [003-price-engine.md](docs/architecture/003-price-engine.md) | mid→buy/sell، Price Tick/Snapshot، TTL/lock، halt |
| [004-frappe-architecture.md](docs/architecture/004-frappe-architecture.md) | سه لایه، Service Layer، transaction/mutex، jobs، hooks |
| [005-security-risk-compliance.md](docs/architecture/005-security-risk-compliance.md) | KYC tiers، providers، 2FA، Risk Flag، privacy، backup |
| [006-api-boundary-bff.md](docs/architecture/006-api-boundary-bff.md) | مرز BFF، auth، idempotency، API contract، error map |
| [007-c4-container-diagram.md](docs/architecture/007-c4-container-diagram.md) | C4 (Context + Container)، trust boundaries، data flowها (Mermaid) |
| [008-threat-model.md](docs/architecture/008-threat-model.md) | threat model MVP، STRIDE، سناریوهای fraud/double-spend، security gates |

### product/
| فایل | موضوع |
|---|---|
| [000-product-blueprint.md](docs/product/000-product-blueprint.md) | محصول، persona، scope، benchmark، ریسک |
| [001-user-journeys.md](docs/product/001-user-journeys.md) | جریان‌های J1–J12 + microcopy + حالت‌های خطا |
| [002-customer-web-app-ux.md](docs/product/002-customer-web-app-ux.md) | design system + spec هر صفحه + navigation |
| [003-admin-ux-frappe-desk.md](docs/product/003-admin-ux-frappe-desk.md) | workspaceها + separation of duties |
| [004-financial-dashboard-spec.md](docs/product/004-financial-dashboard-spec.md) | spec داشبورد مالی مشتری (`/app/home`) + داشبورد ادمین/مالی Desk + drill-down/safety UX |

### planning/
| فایل | موضوع |
|---|---|
| [000-phase-plan.md](docs/planning/000-phase-plan.md) | P0–P12، DoD/gateها، MVP boundary |
| [001-testing-strategy.md](docs/planning/001-testing-strategy.md) | ۱۱ لایه تست + invariant tests |
| [002-open-questions.md](docs/planning/002-open-questions.md) | سؤالات باز (PSP، مجوز، KYC، کارمزد، سقف، custody، delivery) |
| [003-implementation-readiness-gates.md](docs/planning/003-implementation-readiness-gates.md) | چک‌لیست آمادگی پیش از P1 |
| [004-gate-a-arch-signed-off.md](docs/planning/004-gate-a-arch-signed-off.md) | امضای رسمی Gate A (`ARCH_SIGNED_OFF`) + محدوده‌ی مجاز P1 |
| [005-gate-b-schema-frozen-validation.md](docs/planning/005-gate-b-schema-frozen-validation.md) | گزارش اعتبارسنجی Gate B (`SCHEMA_FROZEN`) روی bench واقعی Frappe v15 |
| [006-gate-c-ledger-proven-validation.md](docs/planning/006-gate-c-ledger-proven-validation.md) | گزارش اعتبارسنجی Gate C (`LEDGER_PROVEN`) — P2 پایه‌ی لجر + DB triggers + ۲۲ تست invariant |
| [007-gate-d-frontend-shell-validation.md](docs/planning/007-gate-d-frontend-shell-validation.md) | گزارش اعتبارسنجی Gate D (`FRONTEND_SHELL_READY`) — P3 پوسته‌ی وب + design system + اسکلت BFF (mock) |
| [008-gate-e-identity-onboarding-validation.md](docs/planning/008-gate-e-identity-onboarding-validation.md) | گزارش اعتبارسنجی Gate E (`IDENTITY_ONBOARDING_READY`) — P4 OTP/KYC/Profile/Bank/Device Session + مرز BFF واقعی (provider mock) |

### adr/
ADR-0001 تا ADR-0007 — تصمیمات معماری (Architecture Decision Records).

### apps/frappe/sandoghche_core/ (P1 schema + P2 ledger + P4 identity)
اپ Frappe v15 با نام canonical `sandoghche_core` و ماژول `Sandoghche Core`. L1 (schema، P1) + **L2 Service Layer پایه‌ی لجر (P2)**: `services/` شامل `ledger_service`/`balance_service`/`lock_service`/`idempotency_service`/`reversal_service`/`adjustment_service` + DB-trigger immutability. **P4 هویت/onboarding (L2+L3):** `otp_service`/`identity_service`/`kyc_service`/`bank_account_service`/`device_session_service`/`audit_service` + `providers/` (mock OTP/KYC/bank) + `api/` (auth/profile/kyc/bank/device — whitelisted نازک). جزئیات: [apps/frappe/sandoghche_core/README.md](apps/frappe/sandoghche_core/README.md).

### apps/frontend/ (P3 web shell + P4 identity)
اپ Next.js (App Router) با TypeScript، Tailwind v4 و RTL فارسی. design system مالی،
داشبورد مشتری `/app/home` (بر اساس product/004)، تجربه‌ی تراکنش، جریان‌های mock خرید/فروش/کیف‌پول.
**P4:** مرز BFF واقعی Browser→Next.js→Frappe (نشست httpOnly + CSRF + rate-limit) و صفحات هویت متصل
(`/app/login` OTP، `/app/kyc`، `/app/profile`، `/app/security` + gating داشبورد) با backend دوگانه
(mock پیش‌فرض / frappe). دادهٔ مالی همچنان mock. `FRAPPE_BASE_URL` فقط server-side و بدون leak در bundle.
جزئیات: [apps/frontend/README.md](apps/frontend/README.md).

## وضعیت
- **نسخه:** Foundation Contract v1.1 (شامل ۲۶ یافته‌ی بازبینی متخاصمِ حل‌شده).
- **منبع:** استخراج‌شده از طرح تأییدشده `C:\Users\asus\.claude\plans\lead-platform-cosmic-kettle.md`.
- **مرحله‌ی فعلی:** پایان P4. Gateهای A (`ARCH_SIGNED_OFF`)، B (`SCHEMA_FROZEN`)، C (`LEDGER_PROVEN`، planning/006)، D (`FRONTEND_SHELL_READY`، planning/007) و **E (`IDENTITY_ONBOARDING_READY`، planning/008)** احراز شدند — بنیان هویت/onboarding (OTP، Customer Profile، KYC mock-Shahkar، Bank Account، Device Session) روی Service Layer + API نازک + مرز BFF واقعی (نشست/CSRF/rate-limit) ساخته شد؛ provider‌ها mock، دادهٔ مالی mock، و بدون حرکت پول. آماده برای **P5** (Rial Wallet + PSP(Zarinpal) + Withdrawal(HOLD) + Reconciliation کامل). هنوز هیچ اتصال واقعی PSP/KYC/settlement/deploy وجود ندارد.
