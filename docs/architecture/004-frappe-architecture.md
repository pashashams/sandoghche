# 004 — Frappe Architecture (v15)

> ارث‌بری از [Foundation Contract v1.1](000-foundation-contract-v1.1.md). قاعده‌ی غیرقابل‌مذاکره: **هیچ منطق مالی در DocType controller**.

## 1) سه لایه

```
L3 Whitelisted API   → auth, rate-limit, envelope, ترجمه‌ی خطا. هیچ منطق مالی، هیچ frappe.db.commit.
L2 Service Layer     → همه‌ی منطق مالی، transaction/mutex, idempotency, transition, posting, audit. تست‌پذیر.
L1 DocTypes          → schema, naming, structural validation, enforce immutability. بدون منطق مالی.
```

## 2) ماژول‌های Service Layer

| ماژول | مسئولیت | signature کلیدی |
|---|---|---|
| `ledger_service` | تنها نقطه‌ی نوشتن ledger (I-1/I-7/I-13) | `post_entries(entries, idem_keys, ref, actor)`, `derived_balance(...)`, `reverse_entry(original, reason, actor)` |
| `wallet_service` | موجودی مشتق + چک کفایت (I-8/I-16) | `get_fiat_balance`, `get_asset_balance`, `assert_available_under_lock` |
| `pricing_service` | ingest tick، `create_snapshot(asset, side)` (I-10)، `is_snapshot_valid` | — |
| `fee_service` | `compute_fee` (ROUND_HALF_UP، I-14) | — |
| `order_service` | F-1 orchestration | `create_order`, `lock_price`, `confirm`, `settle`, `reverse` |
| `payment_service` | F-2؛ verify S2S (RRF-06) | `initiate_deposit`, `handle_callback` |
| `withdrawal_service` | F-3؛ HOLD/dispatch (RRF-01) | `request`, `approve`, `dispatch`, `mark_paid`, `mark_failed` |
| `kyc_service` | احراز هویت/بانک (pluggable) | `verify_mobile_ownership`, `verify_iban_ownership` |
| `reconciliation_service` | MVP read-only | `reconcile_psp`, `verify_balance_integrity` |
| `state_machine` | موتور transition + جدول مجاز + یک Audit (I-6/I-15) | `transition(doc, event, actor, ctx)` |
| `idempotency` | ساخت/چک کلید + processed-keys (RRF-12) | — |
| `units` | تبدیل base_unit (بدون hard-code) | — |

> `ledger_service` تنها نقطه‌ی نوشتن هر دو ledger است؛ هیچ ماژول دیگری مستقیماً insert نمی‌کند تا I-1/I-7/I-13 یکجا enforce شوند. هسته‌ی `services/` به HTTP وابسته نیست (تست‌پذیر).

## 3) Transaction Boundaries (RRF-10/11/12)

```python
def settle(order, idem_key):
    sp = frappe.db.savepoint("settle")
    try:
        lock_customer(order.customer)               # Balance Lock row, for_update=True (RRF-10)
        assert_available_under_lock(order)          # available = SUM − reservations (I-16)
        # existence-check قبل از insert؛ unique index ضامن نهایی (RRF-12)
        ledger_service.post_entries(legs, idem_keys, ref=order, actor=...)
        refresh_balance_cache(order.customer, order.asset_code)   # فقط زیر همین قفل (I-3)
        state_machine.transition(order, "settle", actor=...)      # status (RRF-15) + Audit (I-15)
    except IntegrityError:
        frappe.db.rollback(save_point="settle"); return AlreadyProcessed
    except Exception:
        frappe.db.rollback(save_point="settle"); raise
```

- `SUM(ledger)` هرگز `FOR UPDATE`؛ mutex = ردیف `Balance Lock` (per customer در MVP؛ per-(customer,asset) به‌عنوان growth).
- هیچ `frappe.db.commit` در Service Layer (مگر jobها)؛ یک API = یک تراکنش.
- قفل ردیف از over-spend در دو عملیات متفاوت همزمان جلوگیری می‌کند (idempotency فقط double-post را می‌گیرد).

## 4) Immutability — چهار لایه (RRF-09)

| لایه | مکانیزم | پوشش |
|---|---|---|
| L1 | `is_submittable` + submit پس از insert (ledger/audit submit-based؛ Price Tick نه — RRF-13) | UI/ORM استاندارد پس از submit |
| L2 | حذف نقش‌های write/delete/cancel/amend | UI/REST عمومی |
| L3 | `on_update`/`on_trash`/`on_cancel` → `frappe.throw` | bench console، patch، bulk |
| **L4 (v1.1)** | **DB trigger (BEFORE UPDATE/DELETE، SIGNAL SQLSTATE)** روی جداول ledger/audit/price | **`frappe.db.sql`/`db_set`/`set_value`** — تنها لایه‌ای که اینها را می‌گیرد |

اصلاح فقط با `entry_type=REVERSAL` + `reversal_of` (I-9). Audit Log immutability واقعی فقط با DB trigger (حتی System Manager نباید بنویسد).

## 5) Background / Scheduled Jobs (idempotent + state-guarded)

`expire_price_locks` (۱د)، `expire_stale_orders` (۵د)، `expire_otp`، `expire_payment_pending` (۵د)، `retry_payment_verify` (۲د، کلید PG)، `retry_withdrawal_dispatch`، `build_settlement_batch` (روزانه)، `run_reconciliation` (روزانه read-only)، `verify_balance_integrity` (روزانه، I-2/I-3/I-5)، `refresh_balance_cache`.

هیچ job مالی مستقل ledger نمی‌نویسد جز از مسیر `ledger_service` با کلید idempotent.

## 6) Event Hooks

| hook | روی | کاربر مجاز | انجام نمی‌دهد |
|---|---|---|---|
| `validate`/`before_insert` | ledgerها | I-11, I-5, non-null key, signed≠0 | محاسبه‌ی balance |
| `on_update`/`on_trash`/`on_cancel` | ledger/audit | throw (I-1) | — |
| `on_update` | status-دارها | throw اگر `status` بدون `frappe.flags.in_financial_service` تغییر کند (RRF-15؛ flag در `finally` پاک) | — |

**هیچ posting در on_submit.** Trade Order **غیر-submittable** است (RRF-15)؛ posting فقط در `order_service.settle`.

## 7) Permission & Scope (RRF-19)

- نقش‌های canonical: Foundation §I. ledgerها/Audit فقط Service Account create→submit؛ بقیه read.
- perm level برای فیلدهای حساس (`status`/`signed_amount`) — اما ضامن نهایی **DB trigger** است، نه perm level.
- **scope کاربر در Service Layer** بر اساس actor دریافتی فیلتر می‌شود (نه Frappe User Permission، چون همه با service token = Service Account می‌آیند).
- dual-control: `approved_by`/`dispatched_by` از session؛ منع نقش دوگانه (RRF-08).

## 8) Derived Balance Cache (I-2/I-3)

- truth همیشه `SUM(signed_amount)`. cache (`balance_after` + Redis تجمیعی) فقط performance.
- مسیرهای حساس (پیش‌شرط I-8/I-16، settlement) همیشه از `derived_balance()` می‌خوانند، نه cache.
- `balance_after` فقط زیر mutex، در همان تراکنش post نوشته می‌شود (RRF-14). job روزانه‌ی `verify_balance_integrity` هر مغایرت را به‌عنوان defect + Audit + alert گزارش می‌کند.
- derivedها = **Virtual DocField** (هرگز persist؛ RRF-14).

## 9) Naming (RRF-13)
`Fiat/Asset Ledger` و `Price Tick` با **uuid autoname** (نه tabSeries، برای اجتناب از lock contention). بقیه با series قرارداد. `Asset Product.asset_code` read-only پس از create. ریست سالانه‌ی counter سری‌های `.YYYY.` مستند است (انتظار توالی پیوسته نباشد).
