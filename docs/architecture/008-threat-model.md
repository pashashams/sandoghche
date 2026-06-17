# 008 — Threat Model (MVP، عملی)

> ارث‌بری از [Foundation Contract v1.1](000-foundation-contract-v1.1.md). این یک threat model **عملی برای MVP** است (نه آکادمیک کامل). هر تهدید به mitigation موجود و یک یا چند Invariant (I-1..I-16) یا یافته‌ی بازبینی (RRF-01..26) map شده. مرزها و containerها از `007-c4-container-diagram.md`.

---

## 1) Assets to Protect

| دارایی | چرا حیاتی | محل |
|---|---|---|
| **ledgerهای immutable** (Fiat/Asset) | حافظه‌ی پول؛ source of truth موجودی | MariaDB |
| **Audit Log** | تمامیت ممیزی؛ غیرقابل‌انکار بودن عملیات | MariaDB |
| **موجودی کاربر (مشتق)** | پول واقعی کاربر | از SUM(ledger) |
| **PII / KYC** (national_id، شبا، مدارک) | حریم خصوصی + الزام قانونی | encrypted-at-rest |
| **secretها** (FRAPPE_BASE_URL، service token، PSP/Shahkar keys، HMAC، encryption_key) | کلید کل امنیت | vault/env، server-only |
| **session/auth** | جعل هویت = دسترسی به پول | Redis (BFF) |
| **Price Snapshot / Price Tick** | یکپارچگی قیمت معامله | MariaDB (immutable) |
| **پشتوانه‌ی فیزیکی** (later) | اعتبار محصول | Custody Vault |

---

## 2) Actors

| Actor | نیت | قابلیت |
|---|---|---|
| کاربر صادق | معامله | session معتبر، scope خودش |
| **کاربر مهاجم** | سرقت/double-spend/arbitrage | API عمومی BFF، replay، دستکاری payload |
| مهاجم خارجی غیرمحرز | نفوذ | اینترنت، اسکن، brute-force |
| **PSP/Provider مخرب یا compromised** | callback جعلی، mismatch مبلغ | endpoint callback |
| **ادمین داخلی مخرب / compromised** | اختلاس، دستکاری ledger، پاک‌کردن ردپا | دسترسی Desk، نقش‌ها |
| اپراتور سهوی | خطای عملیاتی | عملیات اداری |
| Insider با دسترسی DB | UPDATE/DELETE مستقیم | `frappe.db.sql`، console |

---

## 3) Trust Boundaries (خلاصه از 007)
TB-1 Public → TB-2 Edge(TLS) → TB-3 App(BFF auth) → TB-4 Private(Frappe/DB) → TB-5 External Providers. بیشترین ریسک در «درز» این مرزها (callback، actor-trust، db access) است.

---

## 4) STRIDE Analysis

| تهدید | نمونه | Mitigation | مرجع |
|---|---|---|---|
| **S — Spoofing** | جعل actor در `X-Sandoghche-Actor`؛ جعل session؛ جعل callback PSP | HMAC(actor) + IP allowlist + service token در vault (RRF actor-trust)؛ session opaque httpOnly؛ verify سرور-به-سرور PSP | `006`، RRF-06 |
| **T — Tampering** | UPDATE مستقیم ledger؛ تغییر `signed_amount`/`status` از payload؛ دستکاری Audit | **DB triggers (L4)** + docstatus + permission + hooks؛ `status` فقط via state_machine + `frappe.flags`؛ Audit مصون حتی از System Manager | I-1/I-6/I-9، ADR-0006، RRF-09/15 |
| **R — Repudiation** | انکار یک عملیات مالی | هر عملیات حساس دقیقاً یک `Audit Log` (actor، زمان، before/after) در همان تراکنش | I-15، RRF-21 |
| **I — Information Disclosure** | leak `FRAPPE_BASE_URL`/token؛ افشای PII؛ خواندن داده‌ی کاربر دیگر (IDOR) | BFF (secret server-only)؛ data minimization + encryption at rest؛ **scope در Service Layer** (نه User Permission) | `005`/`006`، اصل ۹، RRF-19 |
| **D — Denial of Service** | اسپم OTP/SMS؛ flood settle؛ flood callback | rate-limit چندلایه (per mobile+IP، per customer، global)؛ `429`+Retry-After؛ workers جدا (`worker-short`) | `006` §4 |
| **E — Elevation of Privilege** | `Customer` به reverse/approve؛ یک نفر maker+checker؛ تغییر perm سپس write | permission سخت + scope؛ dual-control (نقش دوگانه ممنوع)؛ ledger فقط Service Account؛ Audit با DB trigger | RRF-08، `003-admin-ux` |

---

## 5) سناریوهای تخصصی + Mitigation

### 5.1) Financial Fraud (عمومی)
- **مبلغ دستکاری‌شده‌ی client-side:** کلاینت فقط intent می‌فرستد؛ مبلغ/مقدار نهایی از `Price Snapshot` + Service Layer (هرگز محاسبه‌ی مالی client). → اصل ۷، I-10، مرز داده `006` §8.
- **کارمزد دور زده‌شده:** fee همیشه از `Fee Rule` در service؛ entry جدا (I-14)؛ snapshot پارامتر fee را منجمد می‌کند.

### 5.2) Double-Spend
- **برداشت + خرید همزمان از یک موجودی:** `WITHDRAWAL_HOLD` در `request` (کلید `WR:{n}:HOLD`) → در derived_balance دیده می‌شود (RRF-01، I-16).
- **دو سفارش CONFIRMED روی یک موجودی:** چک قطعی فقط در settle زیر `Balance Lock`؛ `available = SUM − reservations` (RRF-02، I-16، ADR-0005).
- **double-click/retry settle:** idempotency_key DB-unique + existence-check (I-7، RRF-12).

### 5.3) Payment Callback Abuse
- **callback جعلی/replay:** verify سرور-به-سرور با PSP (نه payload مرورگر)؛ idempotent با `PG:{gateway}:{authority}`؛ IP allowlist + signature (RRF-06، F-2).
- **mismatch مبلغ (اعلام ۱۰M، پرداخت ۱M):** DEPOSIT = مبلغ **verified**، نه initiate؛ mismatch → Risk Flag + discrepancy (RRF-06).
- **callback تکراری:** no-op موفق (I-7).

### 5.4) Price Manipulation
- **arbitrage روی snapshot کهنه:** TTL + `expire→FAILED`؛ settlement فقط از snapshot معتبر (I-10، ADR-0007).
- **دستکاری قیمت معامله توسط ادمین:** ادمین فقط mid وارد می‌کند؛ buy/sell مشتق با spread پارامتری؛ هر تغییر mid/spread → Audit؛ circuit-breaker fat-finger + second-admin confirm (RRF-17/18، `003`).
- **استفاده از tick زنده در تسویه:** ممنوع؛ فقط Price Snapshot (I-10).

### 5.5) Admin Abuse / Privilege Escalation
- **reverse برای خالی‌کردن:** reverse فقط Finance Approver + reason + چک موجودی زیر mutex (RRF-03)؛ همیشه reversal entry (I-9) + Audit.
- **maker = checker در برداشت:** `approved_by != dispatched_by` از session؛ نقش دوگانه ممنوع (RRF-08).
- **پاک‌کردن ردپا:** Audit Log با **DB trigger** غیرقابل‌تغییر حتی برای System Manager (RRF-09).
- **separation of duties:** Compliance بدون قدرت مالی؛ Pricing بدون دسترسی موجودی؛ Support بدون نوشتن مالی (`003-admin-ux`).

### 5.6) Ledger Tampering
- چهار لایه immutability؛ **DB trigger** تنها لایه‌ای که `db_set`/`frappe.db.sql`/console را می‌گیرد (RRF-09، ADR-0006، I-1).
- اصلاح فقط با `REVERSAL`/`ADJUSTMENT` (که آن هم زیر I-8 است، RRF-03).
- reconciliation روزانه (`SUM` vs cache، vs PSP) + invariant_monitor → هر tamper به‌عنوان discrepancy/alert P1.

### 5.7) Session Hijacking
- cookie opaque httpOnly+Secure+SameSite؛ token Frappe در session store (نه cookie/DOM)؛ rotation پس از login؛ idle+absolute TTL؛ `Device Session` + «خروج از همه»؛ دستگاه جدید برای عملیات حساس → 2FA (`005` §3).

### 5.8) CSRF / Rate-limit
- CSRF double-submit (`X-CSRF-Token`) روی همه‌ی mutationها + SameSite.
- rate-limit per mobile+IP / per customer / global؛ cooldown صعودی OTP؛ `429`+Retry-After (`006` §4).

### 5.9) Provider Failure
- timeout/خطای provider → نتیجه‌ی `PENDING`/`PENDING_REVIEW` (نه FAILED قطعی)؛ retry idempotent با `provider_ref`.
- PSP down: deposit در PENDING؛ `retry_payment_verify`؛ پول کاربر هرگز قبل از verify اضافه نمی‌شود.
- feed قطع: tick stale → خرید/فروش مسدود تا تازه‌شدن (halt یا max_tick_age).
- graceful degradation: balance همیشه از SUM(ledger) بازساختنی (I-2)؛ Redis cache loss بی‌خطر.

---

## 6) MVP Security Checklist

- [ ] BFF: `FRAPPE_BASE_URL`/token هرگز در bundle/DOM/response (تست leak).
- [ ] session opaque httpOnly+Secure+SameSite؛ CSRF double-submit؛ rotation؛ TTL.
- [ ] rate-limit OTP/مالی/global فعال؛ `429`+Retry-After.
- [ ] HMAC(actor) + IP allowlist روی BFF→Frappe؛ service token در vault + rotation.
- [ ] DB triggers immutability روی ledger/audit/price فعال و تست‌شده.
- [ ] UNIQUE index `idempotency_key`؛ existence-check + catch IntegrityError.
- [ ] `Balance Lock` mutex؛ چک I-8/I-16 زیر قفل در settle/dispatch.
- [ ] WITHDRAWAL_HOLD در request؛ dual-control server-side؛ نقش دوگانه ممنوع.
- [ ] DEPOSIT از مبلغ verified سرور-به-سرور؛ mismatch → Risk Flag.
- [ ] settlement فقط از Price Snapshot؛ TTL/expire؛ circuit-breaker قیمت.
- [ ] PII: PAN کامل ذخیره نمی‌شود؛ national_id/شبا encrypted-at-rest؛ IP/device hash؛ لاگ بدون PII/secret.
- [ ] scope کاربر در Service Layer (نه User Permission)؛ IDOR تست‌شده.
- [ ] Audit Log مصون حتی از System Manager؛ هر عملیات حساس یک Audit.
- [ ] reconciliation روزانه + invariant_monitor + alert P1 روی negative balance / mismatch.
- [ ] CSP، security headers، TLS1.2/1.3، HSTS روی nginx.
- [ ] backup رمزنگاری off-site + آزمون restore + DR drill.
- [ ] dependency/secret scan در CI.

---

## 7) Security Gates per Phase

| Phase | Gate امنیتی |
|---|---|
| **P1** | UNIQUE index `idempotency_key` در DB؛ permission ledger=read-only از UI؛ هیچ منطق مالی در controller (lint)؛ schema نام‌ها با Foundation. |
| **P2** | **DB triggers immutability** تست‌شده (حتی `frappe.db.sql` رد می‌شود)؛ `Balance Lock` + چک I-8/I-16 زیر قفل؛ concurrency واقعی روی MariaDB؛ idempotency replay-all-legs؛ همه‌ی invariant tests سبز (`LEDGER_PROVEN`). |
| **P5** | verify سرور-به-سرور PSP + mismatch→Risk Flag؛ WITHDRAWAL_HOLD + dual-control؛ callback IP allowlist + signature + idempotent؛ rate-limit مالی؛ reconciliation کامل با مغایرت تزریقی. |
| **P9** | security scan کامل؛ leak test؛ CSP/headers؛ PII masking؛ DR drill + invariant؛ load/idempotency تحت بار؛ secret rotation runbook؛ **مجوز/الزامات حقوقی (OQ-2) رعایت‌شده**. |

> این gateها مکمل `planning/003-implementation-readiness-gates.md`‌اند؛ هیچ فاز مالی بدون عبور از gate امنیتی فاز قبل آغاز نمی‌شود.
