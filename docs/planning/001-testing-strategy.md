# Planning 001 — Testing Strategy

> ارث‌بری از [Foundation Contract v1.1](../architecture/000-foundation-contract-v1.1.md). اصل راهنما: **حقیقت موجودی فقط `SUM(signed_amount)` است؛ تست‌ها این اصل را از هر جهت می‌کوبند.** هر تست به یک/چند Invariant (I-1..I-16) map می‌شود؛ هیچ تست نباید نام/state/فرمول خارج از قرارداد بسازد.

## 1) یازده لایه (هرم)

| لایه | scope | ابزار | DB | blocking؟ |
|---|---|---|---|---|
| Unit | توابع خالص (rounding، conversion، fee، state-table) | pytest | in-memory | — |
| Service | Service Layer (post/settle/derive/reverse) | pytest + FrappeTestCase | واقعی، rollback per-test | — |
| API / BFF | Frappe whitelisted + BFF route handlers | pytest + vitest/supertest | test site / mock | — |
| Permission | role/perm + scope در Service Layer | pytest + `frappe.set_user` | DB | — |
| **Ledger Invariant** | I-1..I-16 (property-based با hypothesis) | pytest + hypothesis | DB | **بله** |
| **Idempotency** | کلید یکتا، retry، double-callback، concurrency | pytest + thread/connection | MariaDB واقعی | **بله** |
| **Reconciliation** | SUM vs PSP/snapshot/cache | pytest + job runner | DB | **بله** |
| Frontend Component | RTL/فرم/نمایش واحد | Jest + RTL | jsdom | — |
| E2E Happy | جریان کامل خرید/فروش/شارژ/برداشت | Playwright | docker | — |
| E2E Failure | لغو، انقضا، callback failed، موجودی ناکافی، settle_fail | Playwright | docker | — |
| Security | authz/IDOR، CSRF، rate-limit، leak، input | pytest + Playwright | همه | — |

> سه لایه‌ی پررنگ **blocking** در CI‌اند؛ هیچ merge بدون سبزشدن کامل آن‌ها.

## 2) Invariant Tests (نگاشت مستقیم — قلب تست)

| Invariant | ایده‌ی تست |
|---|---|
| I-1 | UPDATE/DELETE ledger → reject؛ تست هم‌سطح DB که حتی `frappe.db.sql("UPDATE ...")` توسط **DB trigger** رد شود (RRF-09) |
| I-2 | پس از N op تصادفی، `derive_balance == SUM`؛ assert که فیلد balance ذخیره‌شده‌ای وجود ندارد (Virtual) |
| I-3 | `balance_after == SUM up-to`؛ cache غلط تزریقی → recon flag |
| I-4 | هر SETTLED → ledger کامل و بالعکس؛ force status بدون ledger → violation |
| I-5 | هر entry reference معتبر؛ orphan-detector |
| I-6 | (state,event) خارج جدول → reject؛ هر transition مجاز دقیقاً یک Audit |
| I-7 | درج دوباره‌ی همان کلید → یک entry؛ concurrency جداگانه (§۳) |
| I-8 | هر دنباله: balance ≥ 0؛ BUY/SELL/withdraw بیش از موجودی → reject در confirm/settle |
| I-9 | reverse → اثر صفر، original دست‌نخورده، هیچ DELETE (count فقط افزایش) |
| I-10 | هر SETTLED یک snapshot؛ تغییر Tick بین lock/settle مقدار settled را عوض نکند |
| I-11 | Fiat=RIAL، Asset≠RIAL؛ entry با asset نامعتبر → reject |
| I-12 | جمع کسرها = مبلغ کامل؛ residual ≤ ارزش ۱ µg (property روی هزاران مقدار) |
| I-13 | شکست وسط post → rollback کامل، هیچ نیمه‌پست، state FAILED |
| I-14 | settle همیشه یک FEE entry جدا؛ DEBIT اصل بدون کسر fee درون آن |
| I-15 | هر عملیات حساس دقیقاً یک Audit |
| **I-16** | **withdrawal hold → عدم double-spend (RRF-01)؛ دو CONFIRMED → عدم overspend در settle (RRF-02)؛ reverse که موجودی منفی می‌کند → reject (RRF-03)** |

الگوی property-based:
```python
@given(ops=lists(operation_strategy(), max_size=200))
def test_invariants_hold(ops):
    cust = make_customer()
    for op in ops: try_apply(op, cust)        # هر op ممکن است طبق precondition رد شود
    assert derive_balance(cust,"RIAL")  >= 0          # I-8
    assert derive_balance(cust,"GOLD18")>= 0          # I-8
    assert derive_balance(cust,"RIAL")  == sum_fiat(cust)   # I-2
    assert no_update_or_delete(cust)                  # I-1
    assert all_settled_have_ledger(cust)              # I-4
    assert available(cust) == derive_balance(cust) - reservations(cust)  # I-16
```

## 3) Idempotency & Concurrency (روی MariaDB واقعی)
- double-click settle → یک‌بار پست، بار دوم AlreadyProcessed، ۳ entry (I-7/I-13).
- callback تکراری PSP (`PG:{gw}:{auth}`) → یک DEPOSIT.
- retry dispatch (`WR:{n}:FIAT`) → یک WITHDRAWAL.
- **race واقعی** با barrier + چند connection: دو settle همزمان همان order → دقیقاً یکی Posted، دیگری AlreadyProcessed. **DB-level UNIQUE** تنها ضمانت قطعی؛ تست ثابت کند connection دوم IntegrityError می‌گیرد و سرویس آن را no-op می‌کند (نه crash، RRF-12).
- lost-update روی `balance_after`: حتی اگر cache خراب شود، truth از SUM می‌آید و recon می‌گیرد (I-3).

## 4) Reconciliation Tests
سه تطبیق: balance vs SUM (I-3)؛ DEPOSIT vs PSP per batch؛ trade conservation (I-12، ≤ ارزش ۱ µg + tag «known rounding residual»، RRF-25/rounding). تزریق مغایرت عمدی → گزارش دقیق (نه false ±)؛ clean → صفر؛ job هیچ ledger ننویسد.

## 5) Security Tests
authz/IDOR (تغییر `customer` در payload → رد؛ scope در Service Layer، RRF-19)؛ FRAPPE_BASE_URL leak (grep bundle/DOM/response)؛ CSRF؛ rate-limit (429)؛ session (httpOnly/secure/sameSite)؛ input (منفی/صفر/float/asset نامعتبر)؛ direct ledger write → 403؛ replay؛ privilege escalation (`Customer` نتواند reverse/approve/ADJUSTMENT)؛ error leakage (فارسی، بدون stack/SQL).

## 6) Fixtures / Seed
**هر fixture فقط از مسیر Service Layer** (نه insert مستقیم ledger) تا داده هم invariantها را رعایت کند: `make_customer`، `seed_fiat`(DEPOSIT واقعی)، `make_asset_product`(GOLD18)، `make_price_snapshot`، `make_trade_order`، `mock_psp`/`mock_shahkar`. تعیین‌پذیری با `freezegun` (انجماد ساعت برای snapshot/expiry). همه‌ی مقادیر integer base_unit (هیچ float).

## 7) ابزار، CI، coverage
pytest + FrappeTestCase + hypothesis + freezegun؛ Jest/RTL + vitest/supertest؛ Playwright (docker، PSP/Shahkar mock). **DB در CI = MariaDB واقعی** (نه SQLite). coverage: Service Layer ۱۰۰٪ branch؛ invariant/idempotency/recon blocking. ترتیب fail-fast:
`lint → unit → service → permission → invariant → idempotency → reconciliation → BFF/API → component → E2E happy → E2E failure → security`
هر merge مشروط به عدم نقض هیچ invariant مالی است.
