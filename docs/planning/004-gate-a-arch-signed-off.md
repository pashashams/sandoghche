# Planning 004 — Gate A Sign-Off (`ARCH_SIGNED_OFF`)

> این سند **امضای رسمی Gate A** است: پایان P0 و تأیید `ARCH_SIGNED_OFF` توسط مالک پروژه. ارث‌بری از [Foundation Contract v1.1](../architecture/000-foundation-contract-v1.1.md) و [Implementation Readiness Gates](003-implementation-readiness-gates.md). این سند فقط مستند است؛ هیچ کدی را مجاز نمی‌کند جز آنچه صراحتاً در بخش «محدوده‌ی مجاز P1» آمده است.

- **تاریخ امضا:** 2026-06-17
- **امضاکننده:** مالک پروژه (Project Owner)
- **دروازه:** Gate A — پایان P0 — `ARCH_SIGNED_OFF`
- **وضعیت:** ✅ **APPROVED / تأییدشده**

---

## ۱) وضعیت مستندسازی P0

مستندسازی **P0 کامل است (P0 documentation is complete).** مجموعه‌ی اسناد canonical تثبیت شده، نام‌ها/enumها/stateها/roleها/invariantها قطعی‌اند، و هر ۲۶ یافته‌ی بازبینی متخاصم (RRF-01..RRF-26) به‌عنوان تصمیم پذیرفته شده‌اند.

## ۲) تصمیم Gate A

**Gate A / `ARCH_SIGNED_OFF` توسط مالک پروژه تأیید می‌شود (approved by the project owner).** تمام بندهای چک‌لیست Gate A در [planning/003](003-implementation-readiness-gates.md) به‌عنوان عبورشده پذیرفته‌اند.

## ۳) اسناد canonical شامل در این تأیید

اسناد زیر بخشی از این sign-off هستند و مرجع رسمی برای P1 به‌بعد محسوب می‌شوند:

| # | سند canonical | فایل |
|---|---|---|
| 1 | **Foundation Contract v1.1** | [architecture/000-foundation-contract-v1.1.md](../architecture/000-foundation-contract-v1.1.md) |
| 2 | **ADR-0001 — Ledger-first architecture** | [adr/ADR-0001-ledger-first-architecture.md](../adr/ADR-0001-ledger-first-architecture.md) |
| 3 | **ADR-0002 — Frappe v15 backend** | [adr/ADR-0002-frappe-v15-backend.md](../adr/ADR-0002-frappe-v15-backend.md) |
| 4 | **ADR-0003 — Next.js BFF boundary** | [adr/ADR-0003-nextjs-bff-boundary.md](../adr/ADR-0003-nextjs-bff-boundary.md) |
| 5 | **ADR-0004 — Integer money & asset units** | [adr/ADR-0004-integer-money-and-asset-units.md](../adr/ADR-0004-integer-money-and-asset-units.md) |
| 6 | **ADR-0005 — Balance lock & mutex model** | [adr/ADR-0005-balance-lock-and-mutex-model.md](../adr/ADR-0005-balance-lock-and-mutex-model.md) |
| 7 | **ADR-0006 — Immutable ledgers with DB triggers** | [adr/ADR-0006-immutable-ledgers-with-db-triggers.md](../adr/ADR-0006-immutable-ledgers-with-db-triggers.md) |
| 8 | **ADR-0007 — Price snapshot & price lock** | [adr/ADR-0007-price-snapshot-and-price-lock.md](../adr/ADR-0007-price-snapshot-and-price-lock.md) |
| 9 | **C4 container diagram** | [architecture/007-c4-container-diagram.md](../architecture/007-c4-container-diagram.md) |
| 10 | **Threat model** | [architecture/008-threat-model.md](../architecture/008-threat-model.md) |
| 11 | **Financial ledger model** | [architecture/001-financial-ledger-model.md](../architecture/001-financial-ledger-model.md) |
| 12 | **State machines** | [architecture/002-state-machines.md](../architecture/002-state-machines.md) |
| 13 | **Price engine** | [architecture/003-price-engine.md](../architecture/003-price-engine.md) |
| 14 | **Frappe architecture** | [architecture/004-frappe-architecture.md](../architecture/004-frappe-architecture.md) |
| 15 | **BFF/API boundary** | [architecture/006-api-boundary-bff.md](../architecture/006-api-boundary-bff.md) |
| 16 | **Product blueprint** | [product/000-product-blueprint.md](../product/000-product-blueprint.md) |
| 17 | **User journeys** | [product/001-user-journeys.md](../product/001-user-journeys.md) |
| 18 | **Customer web app UX** | [product/002-customer-web-app-ux.md](../product/002-customer-web-app-ux.md) |
| 19 | **Admin UX** | [product/003-admin-ux-frappe-desk.md](../product/003-admin-ux-frappe-desk.md) |
| 20 | **Phase plan** | [planning/000-phase-plan.md](000-phase-plan.md) |
| 21 | **Testing strategy** | [planning/001-testing-strategy.md](001-testing-strategy.md) |
| 22 | **Open questions** | [planning/002-open-questions.md](002-open-questions.md) |
| 23 | **Implementation readiness gates** | [planning/003-implementation-readiness-gates.md](003-implementation-readiness-gates.md) |

> یادداشت: [architecture/005-security-risk-compliance.md](../architecture/005-security-risk-compliance.md) به‌عنوان سند پشتیبان مرتبط با **Threat model** نیز بخشی از مجموعه‌ی canonical است.

## ۴) OQ-2 — مجوز/الزامات حقوقی (Legal / Licensing)

**OQ-2 (legal/licensing) به‌رسمیت شناخته شده اما P1 را بلاک نمی‌کند (acknowledged but does not block P1).** این مورد یک پیش‌نیاز باز باقی می‌ماند و **باید پیش از P5 / هرگونه جابه‌جایی پول واقعی (before P5 / real money movement) حل شود.** مرجع: [planning/002-open-questions.md](002-open-questions.md) و [planning/003 → Gate D](003-implementation-readiness-gates.md).

## ۵) محدوده‌ی مجاز P1

- **P1 فقط می‌تواند به‌صورت کار پایه‌ای schema-only روی Frappe آغاز شود (P1 may start only as schema-only Frappe foundation work).** یعنی صرفاً تعریف DocType/schema و foundation طبق Catalog (Foundation §J) و عبور از Gate B (`SCHEMA_FROZEN`).

## ۶) آنچه هنوز تأیید نشده است (Out of scope for this sign-off)

به‌صراحت، هیچ‌یک از موارد زیر هنوز تأیید نشده‌اند:

- ❌ **هیچ اپلیکیشن فرانت‌اند (no frontend app)** — هیچ اسکلت/کد Next.js مجاز نیست.
- ❌ **هیچ پیاده‌سازی ترید (no trading implementation).**
- ❌ **هیچ پیاده‌سازی پرداخت (no payment implementation).**
- ❌ **هیچ سرویس کیف‌پول (no wallet service).**
- ❌ **هیچ استقرار production (no production deploy).**

هر یک از این موارد در فازهای بعدی و فقط پس از عبور از gateهای مربوطه (B/C/D) و حل OQ-2 مجاز خواهد شد.

---

## خلاصه‌ی الزامی (Normative summary)

- ✅ P0 documentation is **complete**.
- ✅ Gate A / `ARCH_SIGNED_OFF` is **approved by the project owner**.
- ⚠️ OQ-2 (legal/licensing) is **acknowledged but does not block P1**; it **must be resolved before P5 / real money movement**.
- ▶️ P1 **may start only as schema-only Frappe foundation work**.
- 🚫 **No** frontend app, **no** trading implementation, **no** payment implementation, **no** wallet service, and **no** production deploy is approved yet.
