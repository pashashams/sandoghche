# 001 — Financial Ledger Model

> ارث‌بری از [Foundation Contract v1.1](000-foundation-contract-v1.1.md). همه‌ی نام‌ها/قواعد canonical‌اند.

## 1) توپولوژی — چهار جزء

| لایه | جزء | نوع |
|---|---|---|
| ظرف | `fiat_wallet` (مفهومی) | container؛ بدون DocType؛ کلید تجمیع = `customer` |
| ظرف | `Asset Account` | container per (customer, asset_code) |
| منبع حقیقت | `Fiat Wallet Ledger` | immutable، `asset_code=RIAL` |
| منبع حقیقت | `Asset Ledger` | immutable، `asset_code` غیرریالی |

```
Customer Profile
   ├─(RIAL)──▶ fiat_wallet (مفهومی) ──▶ Fiat Wallet Ledger  (SUM ⇒ derived_fiat_balance)
   └─(asset)─▶ Asset Account (GOLD18) ─▶ Asset Ledger        (SUM ⇒ derived_asset_balance)
```

- موجودی همیشه `SUM(signed_amount)` (I-2). containerها فقط anchor تجمیع‌اند.
- `balance_after` فقط cache (I-3)؛ فقط زیر mutex نوشته می‌شود؛ هرگز source of truth.
- مدل علامت: یک ستون `signed_amount` (`+` credit، `−` debit) — `SUM()` و reversal را بدیهی می‌کند.

## 2) خرید (BUY) — ریال → طلا

```
fee_rial        = compute_fee(amount_rial, fee_rule)         # ROUND_HALF_UP, fee_basis
amount_net_rial = amount_rial - fee_rial                     # (FEE_IN)
price           = snapshot.price_per_gram_rial               # I-10, جهت‌دار BUY
qty_base        = floor(amount_net_rial * GRAM_IN_BASE / price)   # FLOOR
```

سه leg در **یک تراکنش** (I-13)، هرکدام idempotency_key خودش (I-7):

| leg | ledger | entry_type | signed_amount | key |
|---|---|---|---|---|
| FIAT اصل | Fiat | `TRADE_BUY_DEBIT` | `−amount_net_rial` | `TO:{name}:FIAT` |
| FEE | Fiat | `FEE` | `−fee_rial` | `TO:{name}:FEE` |
| ASSET | Asset | `TRADE_BUY_CREDIT` | `+qty_base` | `TO:{name}:ASSET` |

**مثال عددی:** `amount_rial=50,000,000`؛ fee ۰٫۵٪ FEE_IN؛ `price=38,500,000`.
```
fee_rial        = ROUND_HALF_UP(50,000,000 × 0.005) = 250,000
amount_net_rial = 49,750,000
qty_base        = floor(49,750,000 × 1,000,000 / 38,500,000) = floor(1,292,207.79) = 1,292,207 µg  (۱٫۲۹۲ گرم)
residual        ≈ 49,750,000 − (1,292,207×38,500,000/1,000,000) ≈ 30.5 ریال  (< ارزش ۱ µg)
```
جمع دو leg ریالی = `−50,000,000` = کل `amount_rial` (I-12). residual در wallet می‌ماند و در reconciliation به‌عنوان «known rounding residual» شناخته می‌شود.

## 3) فروش (SELL) — طلا → ریال

```
price       = snapshot.price_per_gram_rial   # جهت‌دار SELL
gross_rial  = floor(qty_base * price / GRAM_IN_BASE)   # FLOOR
fee_rial    = compute_fee(gross_rial, fee_rule)
payout_rial = gross_rial - fee_rial
```
legها: `TRADE_SELL_DEBIT(−qty_base, ASSET)`, `TRADE_SELL_CREDIT(+gross_rial, FIAT)`, `FEE(−fee_rial, FIAT)`.

**مثال:** `qty_base=1,000,000 µg` (۱ گرم)؛ `sell_price=38,000,000`؛ fee ۰٫۵٪.
```
gross_rial  = 38,000,000؛  fee_rial = 190,000؛  payout_rial = 37,810,000  (۳,۷۸۱,۰۰۰ تومان)
```

## 4) Spread vs Fee

| مفهوم | کجا | ledger entry؟ | رؤیت کاربر |
|---|---|---|---|
| **Spread** | داخل `price_per_gram_rial` (snapshot) | **خیر** | به‌صورت تفاوت buy/sell |
| **Fee** | FWL entry جدا `entry_type=FEE` (I-14) | بله | بله، در preview |

مدل spread (RRF-18): `buy = mid + floor(mid·spread_bps_buy/10000) + markup`؛ `sell = mid − ceil(mid·spread_bps_sell/10000) − markup` (پارامترها در `System Config`). جزئیات: `003-price-engine.md`.

## 5) کارمزد (Fee Rule، RRF-22)

فیلدها: `fee_code`, `asset_code`, `side`(BUY/SELL/BOTH), `fee_model`(PERCENT/FLAT/TIERED), `fee_bps`, `fee_flat_rial`, `min_fee_rial`, `max_fee_rial`, `fee_basis`(FEE_IN/FEE_ON_TOP), `rounding`(ثابت ROUND_HALF_UP), `valid_from`, `valid_to`, `is_active`.

```
def compute_fee(base_amount_rial, fee_rule) -> int:
    raw = base_amount_rial * fee_rule.fee_bps / 10_000   # یا fee_flat_rial / TIERED
    fee = ROUND_HALF_UP(raw)
    fee = clamp(fee, fee_rule.min_fee_rial, fee_rule.max_fee_rial)
    return int(fee)
```
- `FEE_IN`: کارمزد از داخل `amount_rial` (مثال بخش ۲). `FEE_ON_TOP`: کاربر `amount_rial + fee_rial` می‌پردازد.
- **MVP single-sided (RRF-04):** فقط FEE entry منفی روی کاربر؛ درآمد ضمنی؛ reconciliation `SUM(FEE)` را گزارش می‌کند. بدون حساب درآمد سیستمی / leg چهارم. double-entry حسابداری → فاز later.

## 6) سناریوهای حساس

| سناریو | پاسخ |
|---|---|
| پرداخت موفق، callback نیامد | job `retry_payment_verify` با verify سرور-به-سرور؛ مبلغ = **verified** (RRF-06)؛ کلید `PG:{gateway}:{authority}`؛ تکرار = no-op. |
| تغییر قیمت در لحظه‌ی تأیید | snapshot منجمد + TTL؛ confirm قبل از انقضا = همان قیمت؛ بعد = `expire→FAILED` + re-preview (I-10). |
| نیمه‌کاره در ledger | غیرممکن (atomic، I-13)؛ شکست = rollback کامل → FAILED. |
| نیمه‌کاره فرآیندی (شارژ→خرید) | استقلال ledgerها؛ پول در wallet می‌ماند؛ بدون جبران فعال. |
| اصلاح ادمین | فقط `REVERSAL`/`ADJUSTMENT` + approver + reason + Audit Log؛ زیر mutex با چک موجودی (RRF-03)؛ هرگز ویرایش مستقیم. |

## 7) Reservation & Mutex (I-16، RRF-01/02/10)

```
available(customer, asset) = derived_balance(customer, asset)
                           − SUM(amount_rial سفارش‌های CONFIRMED نامنقضی)
                           − SUM(WITHDRAWAL_HOLDهای فعال)
```
- چک قطعی I-8 **فقط در `settle`/`dispatch` زیر `Balance Lock` (mutex per customer)**.
- `SUM(ledger)` هرگز `FOR UPDATE` نمی‌شود؛ mutex = ردیف `Balance Lock`.
- daily limit روی `SETTLED + CONFIRMED-فعال`، زیر همان mutex (RRF-25).

## 8) Reconciliation (MVP read-only)

سه تطبیق: (۱) `balance_after` == `SUM` (I-3)؛ (۲) `SUM(DEPOSIT)` == جمع PSP per `Settlement Batch`؛ (۳) trade conservation (I-12، اختلاف ≤ ارزش ۱ µg + tag «known rounding residual»). مغایرت = defect برای بررسی دستی؛ اصلاح فقط با reversal (I-9). job هیچ ledger نمی‌نویسد.

## 9) نگاشت به Invariants
این سند مستقیماً I-2, I-3, I-7, I-8, I-9, I-10, I-12, I-13, I-14, I-16 را پیاده می‌کند. لیست کامل: Foundation §K.
