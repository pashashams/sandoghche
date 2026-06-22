# Planning 006 — Gate C Validation (`LEDGER_PROVEN`)

> گزارش اعتبارسنجی **Gate C / `LEDGER_PROVEN`** برای P2 (پایه‌ی لجر تغییرناپذیر). ارث‌بری از [Foundation Contract v1.1](../architecture/000-foundation-contract-v1.1.md)، [001-financial-ledger-model](../architecture/001-financial-ledger-model.md)، [ADR-0005](../adr/ADR-0005-balance-lock-and-mutex-model.md)، [ADR-0006](../adr/ADR-0006-immutable-ledgers-with-db-triggers.md)، [001-testing-strategy](001-testing-strategy.md). پیش‌نیاز: [Gate B](005-gate-b-schema-frozen-validation.md).

- **تاریخ:** 2026-06-22
- **دروازه:** پایان P2 — `LEDGER_PROVEN` (سخت‌ترین gate)
- **نتیجه:** ✅ **PASS** — ۲۲/۲۲ تست سبز روی MariaDB واقعی (Docker dev)

---

## ۱) آنچه پیاده شد (Service Layer L2 + DB guards)

اپ: `apps/frappe/sandoghche_core`. همه‌ی منطق مالی در Service Layer؛ هیچ منطق مالی در controllerها.

| ماژول | مسئولیت | invariant |
|---|---|---|
| `services/constants.py` | enumها، RIAL، GRAM_IN_BASE، entry_type سetها | — |
| `services/exceptions.py` | `LedgerError`/`InvalidLedgerEntry`/`InsufficientBalance`/`ReversalError` | — |
| `services/idempotency_service.py` | `find_existing_entry` (no-op fast path) | I-7, RRF-12 |
| `services/lock_service.py` | `ensure_balance_lock`, `lock_customer_balance` (row `FOR UPDATE`) | ADR-0005, RRF-10 |
| `services/balance_service.py` | `get_derived_fiat_balance`, `get_derived_asset_balance`, `get_spendable_balance`, `assert_can_debit` | I-2, I-8, I-16 |
| `services/ledger_service.py` | **تنها نقطه‌ی نوشتن** ledger: `post_fiat_entry`, `post_asset_entry`, `_post_entry`, `post_atomic`, `write_audit_log`, `ensure_asset_account` | I-1/3/5/7/11/13 |
| `services/reversal_service.py` | `reverse_ledger_entry` (entry معکوس جدید) | I-9, RRF-03 |
| `services/adjustment_service.py` | `post_adjustment` (نیازمند reason/actor/reference + Audit) | I-5, I-15 |
| `setup.py` (`ensure_immutability_triggers`) | DB triggers سطح MariaDB | I-1, RRF-09 |

**مدل posting:** `validate → lock customer (ADR-0005) → idempotent replay (I-7) → balance_after زیر قفل (I-3) → insert + submit (append-only، ADR-0006 L1)`. اصلاح فقط با REVERSAL/ADJUSTMENT (هرگز update/delete، I-9).

**DB triggers (ADR-0006 L4):** `BEFORE UPDATE`/`BEFORE DELETE` با `SIGNAL SQLSTATE '45000'` روی ۵ جدول immutable (Fiat/Asset Ledger، Audit Log، Price Snapshot: مسدود وقتی `docstatus=1`؛ Price Tick: همیشه). ساخت idempotent (`DROP IF EXISTS`+`CREATE`) از طریق `after_install`/`after_migrate` (+ patch v0_2). روی fresh install و migrate مکرر امن و non-destructive. **۱۰ trigger تأیید شد** (۵ جدول × update/delete).

## ۲) محیط اعتبارسنجی

Docker ephemeral (مثل P1B): `frappe/bench` + Frappe `version-15` (Python 3.12.12) + MariaDB 11.8 + Redis؛ site `sandoghche.localhost`. `install-app` + `migrate` تمیز؛ هیچ فایل Docker در مخزن.

## ۳) دستورات

```bash
bench --site sandoghche.localhost install-app sandoghche_core   # triggers + indexes via after_install
bench --site sandoghche.localhost migrate                        # ensure_schema_guards (idempotent)
bench --site sandoghche.localhost run-tests --app sandoghche_core
```

## ۴) نتایج تست — ۲۲/۲۲ PASS

```
Ran 22 tests in ~1.6s — OK
```

| Invariant | تست | اثبات |
|---|---|---|
| **I-1** | `test_immutability` (×3) + `test_all_triggers_present` | `frappe.db.sql("UPDATE/DELETE ...")` روی ردیف submitted → **DB trigger reject**؛ original دست‌نخورده؛ Audit Log هم immutable (RRF-09) |
| **I-2** | `test_derived_equals_sum`, `test_asset_entry_balance` | `derived_balance == SUM(signed_amount)` (fiat و asset) |
| **I-3** | `test_balance_after_tracks_running_sum`, `test_deposit_*` | `balance_after == SUM up-to`، زیر mutex |
| **I-5** | `test_reject_missing_reference` | entry بدون reference → reject |
| **I-7** | `test_idempotent_replay` | درج دوباره‌ی همان key → یک entry، balance دوبرابر نمی‌شود |
| **I-8** | `test_insufficient_balance_rejected` | debit بیش از موجودی (با `enforce_non_negative`) → reject؛ balance بدون تغییر |
| **I-9** | `test_reversal_*` (×2) | reverse = entry معکوس جدید با `reversal_of`؛ original دست‌نخورده؛ idempotent؛ هیچ DELETE (count فقط +۱) |
| **I-11** | `test_single_asset_rules` | Fiat=RIAL، Asset≠RIAL، entry_type معتبر per ledger |
| **I-13** | `test_atomic_*` (×2) | post چندleg اتمیک؛ شکست یک leg → rollback کامل (هیچ نیمه‌پست) |
| **I-16** | `test_spendable_and_hold` | `spendable = derived − reservations`؛ `WITHDRAWAL_HOLD` (entry لجری، RRF-01) موجودی قابل‌خرج را کم می‌کند؛ overspend → reject |
| **RRF-03** | `test_reversal_into_negative_rejected` | reverse که balance را منفی کند → reject (زیر mutex) |
| no-float | `test_reject_float_amount`, `test_reject_zero_amount` | فقط integer غیرصفر برای پول/دارایی |
| adjustment | `test_adjustment_*` (×2) | نیازمند reason/actor/reference؛ یک Audit Log می‌نویسد |

## ۵) یافته‌ی schema برطرف‌شده (مجاز با اثبات تست P2)

**defect:** درج هر `Customer Profile` با خطا می‌شکست. علت: فیلدهای **Virtual** `kyc_tier`/`risk_level` به‌صورت `Select` با `options` تعریف شده بودند، اما Frappe **`options` یک فیلد Virtual را به‌عنوان عبارت محاسبه‌ی مقدار `safe_eval` می‌کند** → `SyntaxError` روی `TIER_1`. Gate B این را نگرفت چون هرگز یک Customer Profile insert نکرد (فقط Asset Product fixture).

**fix (حداقلی):** هر دو فیلد به `Data` با `is_virtual=1` و **بدون options** تغییر کردند (مقادیر canonical در description باقی ماند). خاصیت «Virtual، derived، غیرذخیره» (RRF-14/24) حفظ شد؛ محاسبه‌ی واقعی tier در P4+ می‌آید. این تنها تغییر schema در P2 بود و طبق قاعده «تغییر schema فقط با اثبات defect توسط تست P2» مجاز است.

## ۶) محدوده و caveats صادقانه

- **concurrency واقعی چند-connection** (دو settle همزمان روی MariaDB با barrier): در P2 منطق idempotency به‌صورت **ترتیبی** (replay → یک entry) اثبات شد و ضمانت قطعی = **UNIQUE index سطح DB** (Gate B). تست race چند-connection واقعی نیازمند harness اختصاصی (testing-strategy §3) است و در iteration بعدی P2/CI اجرا می‌شود؛ کف سخت‌افزاری (unique index + `Balance Lock` + savepoint) آماده است.
- invariantهای وابسته به فلوهای بالادست **در این gate اثبات نمی‌شوند** چون آن فلوها هنوز ساخته نشده‌اند: **I-4** (SETTLED↔ledger)، **I-6** (state machine)، **I-10** (settlement از snapshot)، **I-12** (trade conservation)، **I-14** (fee در settle) — همگی P6/P7. P2 فقط **primitiveهای عمومی** را اثبات می‌کند که آن فلوها بعداً compose می‌کنند.
- `get_spendable_balance` در P2 = `derived − active_reservations`؛ منبع reservation خارج‌از‌لجر (سفارش‌های CONFIRMED، RRF-02) در P7 وصل می‌شود (الان ۰). `WITHDRAWAL_HOLD` به‌صورت entry لجری مدل شده (RRF-01) و در `derived` منعکس است.

## ۷) آنچه عمداً پیاده نشد (خارج P2)

هیچ‌یک از این‌ها در P2 لمس نشد: frontend/Next.js، BFF، PSP/Zarinpal، OTP/Shahkar/KYC provider، settlement خرید/فروش (Trade Order F-1)، deposit/withdrawal flow واقعی، price engine runtime، فایل Docker/deploy production، حرکت پول واقعی.

## ۸) حکم

✅ **Gate C / `LEDGER_PROVEN` احراز شد** (در runtime توسعه): پایه‌ی لجر immutable، idempotent، mutex-protected، با DB-trigger immutability و تست‌های invariant سبز. آماده برای **P3** (Web shell + design system + BFF skeleton، موازی) و فلوهای مالی بالادست (P5/P7) که این primitiveها را compose می‌کنند.
