# Planning 003 — Implementation Readiness Gates

> این سند **چک‌لیست دروازه‌ای** است که باید پیش از شروع پیاده‌سازی عبور کند. هیچ کدی نوشته نمی‌شود تا این gateها سبز شوند. ارث‌بری از [Foundation Contract v1.1](../architecture/000-foundation-contract-v1.1.md).

## Gate A — پایان P0 (`ARCH_SIGNED_OFF`) — لازم پیش از P1

- [ ] Foundation Contract v1.1 به‌عنوان canonical تأیید شده و همه‌ی نام‌ها/enumها/stateها/roleها/invariantها قطعی‌اند.
- [ ] هر ۲۶ یافته‌ی بازبینی (Foundation §L، RRF-01..RRF-26) به‌عنوان تصمیم پذیرفته شده.
- [ ] ۷ ADR (ADR-0001..0007) تأیید و merge شده.
- [ ] **C4 (Context + Container) مستند شده** (`architecture/007-c4-container-diagram.md`) — containerها، trust boundaries، data flow عملیات اصلی.
- [ ] **Threat model MVP مستند شده** (`architecture/008-threat-model.md`) — STRIDE، سناریوهای fraud/double-spend/callback/price/admin/ledger/session، MVP security checklist، security gates فازها.
- [ ] ماتریس Invariant↔Phase (I-1..I-16 → owner phase) کامل است.
- [ ] هر provider خارجی (OTP/SMS، Shahkar، card/IBAN verify، PSP) یک interface انتزاعی مستند دارد.
- [ ] UX blueprint همه‌ی stateهای F-1/F-2/F-3 را به صفحه/حالت UI map کرده.
- [ ] پاسخ سؤالات با تأثیر بالا که برای P1 لازم‌اند روشن است (هیچ‌کدام نباید P1 را بلاک کند؛ OQ-2 مجوز پیش از P5 لازم است نه P1).

## Gate B — پایان P1 (`SCHEMA_FROZEN`) — لازم پیش از P2

- [ ] همه‌ی DocType JSONهای v1.1 طبق Catalog (Foundation §J) ساخته شده‌اند.
- [ ] naming series عیناً مطابق Catalog؛ ledgerهای پرحجم و Price Tick با **uuid autoname** (نه tabSeries، RRF-13).
- [ ] **UNIQUE index روی `idempotency_key`** در هر دو ledger در DB تأیید شد (insert تکراری → IntegrityError).
- [ ] index مرکب `(customer, asset_code)` روی هر دو ledger.
- [ ] فیلدهای derived (`derived_*`, `kyc_tier`, `risk_level`) به‌صورت **Virtual DocField** تعریف شده‌اند (RRF-14).
- [ ] permission model: ledger/audit برای همه read-only از UI؛ نقش‌های canonical (Foundation §I).
- [ ] fixture `Asset Product=GOLD18` با مقادیر دقیق (base_unit_scale=1000000، display_unit_scale=1000، purity=750، min/max order) load می‌شود.
- [ ] `bench migrate` تمیز؛ lint نام DocType/field با Foundation سبز (هر انحراف = defect).
- [ ] **هیچ منطق مالی در controller** (lint ضد import service در controller).

## Gate C — پایان P2 (`LEDGER_PROVEN`) — سخت‌ترین gate؛ لازم پیش از هر فاز مالی (P5/P6/P7)

- [ ] **DB triggers (BEFORE UPDATE/DELETE، SIGNAL SQLSTATE)** روی `tabFiat Wallet Ledger`, `tabAsset Ledger`, `tabAudit Log`, `tabPrice Tick`, `tabPrice Snapshot` فعال و تست‌شده (حتی `frappe.db.sql` رد می‌شود) — RRF-09.
- [ ] **`Balance Lock`** mutex per customer پیاده و الگوی `lock → SUM(no FOR UPDATE) → post → cache → transition` تثبیت شده (RRF-10).
- [ ] الگوی savepoint با نام یکسان (`settle`) + existence-check + catch IntegrityError → AlreadyProcessed (RRF-11/12).
- [ ] primitiveِ `Price Snapshot.freeze` immutable کار می‌کند (I-10).
- [ ] state_machine engine: transition خارج جدول → reject + Audit (I-6).
- [ ] **همه‌ی تست‌های Invariant I-1..I-16 سبز** (شامل property-based hypothesis).
- [ ] **تست concurrency واقعی روی MariaDB** (نه SQLite): دو settle همزمان → یک post (I-7/I-13).
- [ ] reconciliation internal (SUM vs cache) read-only کار می‌کند (I-2/I-3).
- [ ] coverage Service Layer مالی = ۱۰۰٪ branch.

## Gate D — پایان P9 (`MVP_SHIPPABLE`) — لازم پیش از عرضه

- [ ] DR drill: restore از backup + `verify_ledger_invariants` سبز (I-2/I-3/I-4).
- [ ] invariant_monitor دوره‌ای روی production-like سبز (I-1..I-16).
- [ ] load/idempotency تحت بار بدون نقض invariant.
- [ ] security: عدم leak `FRAPPE_BASE_URL`، CSP، rate-limit، PII masking، dependency scan.
- [ ] reconciliation روزانه‌ی خودکار سبز؛ alert P1 روی هر مغایرت/negative balance.
- [ ] **مجوز/الزامات حقوقی (OQ-2)** روشن و رعایت‌شده.
- [ ] providerهای production واقعی (PSP/Shahkar/bank) متصل و sandbox→prod جدا.

## قاعده‌ی سراسری
- هیچ فاز مالی بالادست بدون عبور کامل از **Gate C** آغاز نمی‌شود.
- هر تغییر schema پس از `SCHEMA_FROZEN` فقط با migration رسمی **additive** روی ledgerها (RRF immutability).
- وضعیت فعلی مخزن: **documentation-only**؛ هیچ‌یک از gateهای B/C/D هنوز قابل ارزیابی نیست (کدی وجود ندارد). فقط Gate A در دست تکمیل است.
