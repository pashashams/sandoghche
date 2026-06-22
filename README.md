# صندوقچه — Project Documentation

> **وضعیت: P1 — پایه‌ی schema (Frappe).** Gate A (`ARCH_SIGNED_OFF`) امضا شده (planning/004) و کار P1 فقط به‌صورت **schema-only** آغاز شده است: `apps/frappe/sandoghche_core` شامل DocType schemaها، naming، linkها، permissionها، نقش‌های canonical و fixtureِ GOLD18 است. **هیچ منطق مالی، ledger posting، wallet/trade/payment/withdrawal، DB trigger، یا API endpoint وجود ندارد** و نباید تا فازهای بعدی (planning/000) ساخته شود. هیچ frontend/Next.js، Docker/deploy یا تغییر production هنوز مجاز نیست.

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

### adr/
ADR-0001 تا ADR-0007 — تصمیمات معماری (Architecture Decision Records).

### apps/frappe/sandoghche_core/ (P1 schema + P2 ledger foundation)
اپ Frappe v15 با نام canonical `sandoghche_core` و ماژول `Sandoghche Core`. L1 (schema، P1) + **L2 Service Layer پایه‌ی لجر (P2)**: `services/` شامل `ledger_service`/`balance_service`/`lock_service`/`idempotency_service`/`reversal_service`/`adjustment_service` + DB-trigger immutability. L3 (`api/`) هنوز خالی است. جزئیات: [apps/frappe/sandoghche_core/README.md](apps/frappe/sandoghche_core/README.md).

## وضعیت
- **نسخه:** Foundation Contract v1.1 (شامل ۲۶ یافته‌ی بازبینی متخاصمِ حل‌شده).
- **منبع:** استخراج‌شده از طرح تأییدشده `C:\Users\asus\.claude\plans\lead-platform-cosmic-kettle.md`.
- **مرحله‌ی فعلی:** پایان P2. Gate A (`ARCH_SIGNED_OFF`)، Gate B (`SCHEMA_FROZEN`) و **Gate C (`LEDGER_PROVEN`، planning/006)** احراز شدند — پایه‌ی لجر immutable با DB-trigger، Balance Lock، idempotency و reversal/adjustment روی MariaDB واقعی با ۲۲ تست invariant سبز اثبات شد. آماده برای **P3** (Web shell + design system + BFF skeleton). هنوز هیچ frontend/PSP/KYC/settlement/deploy وجود ندارد.
