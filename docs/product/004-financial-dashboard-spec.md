# Product 004 — Financial Dashboard Spec (Customer + Admin)

> ارث‌بری از [Foundation Contract v1.1](../architecture/000-foundation-contract-v1.1.md). همه‌ی نام‌ها/stateها/entry_typeها/roleها/invariantها **عیناً** canonical‌اند؛ هر انحراف یک defect است. این سند **فقط مشخصات (spec)** است — هیچ کد/پیاده‌سازی. مرتبط: [002-customer-web-app-ux](002-customer-web-app-ux.md)، [003-admin-ux-frappe-desk](003-admin-ux-frappe-desk.md)، [001-financial-ledger-model](../architecture/001-financial-ledger-model.md)، [002-state-machines](../architecture/002-state-machines.md)، [003-price-engine](../architecture/003-price-engine.md).

## 0) اصول طراحی (Principles)

1. **سطح کنترل مالی، نه صفحه‌ی تزئینی.** داشبورد مشتری ابزار اصلی تصمیم‌گیری مالی است: موجودی، قیمت، اقدام.
2. **موجودی همیشه مشتق (I-2).** هر عدد موجودی از `SUM(signed_amount)` لجر می‌آید؛ هرگز عددِ ذخیره‌شده‌ی قابل‌ویرایش نمایش داده نمی‌شود. UI فقط `derived_balance` و «قابل‌خرج» (I-16) را می‌خواند.
3. **هیچ منطق مالی در UI.** UI فقط حالت را نمایش می‌دهد؛ محاسبه/تسویه/قیمت در Service Layer (L2) است. داشبورد از BFF (`006-api-boundary-bff`) می‌خواند، نه مستقیم از Frappe.
4. **صداقت عددی.** هیچ کارمزد پنهان، هیچ عدد مبهم؛ همه‌ی اعداد با فرمت یکسان (بخش G).
5. **حالت صریح.** هیچ وضعیت تراکنش مبهم نباشد؛ هر state یک برچسب فارسی قطعی دارد (بخش B).

---

## A) داشبورد مشتری — `/app/home`

### A.1) چیدمان (mobile-first, RTL)

ترتیب عمودی موبایل (تک‌ستون)، در دسکتاپ ۲–۳ ستون. اولویت از بالا:

```
[Header: نام، وضعیت KYC chip، آیکن اعلان]
[Card 1 — Portfolio Value]  ← بزرگ‌ترین، ارزش کل پرتفوی (ریال/تومان)
[Card 2 — Price Strip]      ← قیمت خرید/فروش + تازگی قیمت + شمارش معکوس
[CTA Row]                   ← خرید / فروش / واریز / برداشت  (+ «تکمیل احراز» اگر لازم)
[Card 3 — Rial Wallet]      ← موجودی ریالی + «قابل‌خرج»
[Card 4 — Gold Balance]     ← موجودی GOLD18 (g/mg) + ارزش تخمینی ریال
[Card 5 — Pending Strip]    ← سفارش/واریز/برداشت در جریان (badge شمارشی)
[Card 6 — Recent Activity]  ← ۵ تراکنش اخیر + لینک «همه تراکنش‌ها»
[Trust Microcopy Footer]
```

### A.2) کارت‌ها و منبع داده (همه از BFF؛ منبع نهایی = لجر/سرویس)

| کارت | محتوا | منبع canonical | یادداشت |
|---|---|---|---|
| **Portfolio Value** | ارزش کل = موجودی ریالی + ارزش تخمینی طلا | `derived_balance(RIAL)` + `derived_balance(GOLD18)` × `Price Snapshot/Tick.sell` | ارزش طلا «تخمینی» با قیمت فروش لحظه‌ای؛ برچسب «تقریبی» |
| **Rial Wallet** | موجودی ریالی + قابل‌خرج | Fiat `derived_balance` − active reservations (I-16) | قابل‌خرج = `derived_balance − (CONFIRMED فعال + WITHDRAWAL_HOLD)` |
| **GOLD18 Balance** | مقدار به g/mg | Asset `derived_balance` (base_unit µg) | تبدیل با `Asset Product.*_unit_scale` (بخش G) |
| **Estimated Gold Value** | ارزش ریال/تومان | `gold_base × price_per_gram_rial / GRAM_IN_BASE` (FLOOR) | فقط presentation؛ «تقریبی، تا تسویه قطعی نیست» |
| **Price Strip** | buy & sell per gram | `Price Snapshot` (در quote فعال) یا آخرین `Price Tick` mid→buy/sell | RRF-18: buy=FLOOR، sell=CEIL روی spread |
| **Price Freshness** | آخرین به‌روزرسانی + TTL | `Price Tick.tick_datetime` + `System Config.price_tick_ttl_seconds` / `price_snapshot_ttl_seconds` | اگر stale → «قیمت قدیمی، استعلام مجدد» |
| **KYC Status** | chip + اقدام لازم | `Customer Profile.kyc_status` {UNVERIFIED, PENDING, VERIFIED, REJECTED, SUSPENDED} + `kyc_tier` (virtual) | اقدام لازم بر اساس tier هدف عملیات |
| **Pending Orders** | شمارش `Trade Order` در حالت غیرنهایی | `Trade Order.status ∈ {DRAFT, PRICE_LOCKED, CONFIRMED}` | CONFIRMED = «در حال تسویه» |
| **Pending Deposits** | `Payment Gateway Transaction` باز | `status ∈ {INITIATED, PENDING}` | F-2 |
| **Pending Withdrawals** | `Withdrawal Request` باز | `status ∈ {REQUESTED, APPROVED, PROCESSING}` | F-3؛ HOLD در موجودی منعکس است (RRF-01) |
| **Recent Transactions** | ۵ ردیف اخیر تایم‌لاین یکپارچه | union لجرها + سفارش/پرداخت/برداشت (بخش B) | لینک به تاریخچه‌ی کامل |
| **Last Successful Buy/Sell** | آخرین `Trade Order` با `status=SETTLED` | `Trade Order` order by `settled_at` | میان‌بُر «خرید/فروش مجدد» |
| **Failed/Expired Orders** | `Trade Order` ناموفق | `status ∈ {FAILED, CANCELLED, REVERSED}` یا `Price Snapshot.status=EXPIRED` | پیام شفاف بدون اضطراب مالی (بخش B.4) |

### A.3) CTAهای اصلی (gating صریح)

| CTA | مقصد | شرط فعال بودن | پیام اگر غیرفعال |
|---|---|---|---|
| **خرید طلا** | flow Buy | KYC کافی + قیمت معتبر + `Asset Product.is_tradable` + بدون Risk block | `KYC_TIER_REQUIRED` / `ASSET_NOT_TRADABLE` / `RISK_BLOCKED` |
| **فروش طلا** | flow Sell | KYC کافی + موجودی GOLD18 قابل‌خرج > حداقل | `INSUFFICIENT_ASSET_BALANCE` / `AMOUNT_OUT_OF_RANGE` |
| **واریز ریال** | flow Deposit | KYC کافی برای tier واریز | `KYC_TIER_REQUIRED` |
| **برداشت ریال** | flow Withdrawal | حساب بانکی VERIFIED + موجودی قابل‌خرج | `BANK_NOT_VERIFIED` / `INSUFFICIENT_FIAT_BALANCE` |
| **تکمیل احراز** | flow KYC | فقط وقتی `kyc_status ≠ VERIFIED` یا tier ناکافی | — |

> همه‌ی پیام‌های خطا از جدول canonical Error Codes (Foundation §G) می‌آیند؛ traceback خام هرگز نمایش داده نمی‌شود.

### A.4) ریزنوشته‌ی اعتماد/ریسک (microcopy)

- «قیمت تا چند ثانیه معتبر است» (با شمارش معکوس واقعی روی `Price Snapshot.expires_at`).
- «موجودی‌ها از دفتر تراکنش محاسبه می‌شوند» (I-2).
- «برداشت‌ها پس از بررسی انجام می‌شوند» (dual-control F-3، RRF-08).
- «ارزش طلا تقریبی است و تا لحظه‌ی تسویه قطعی نیست» (I-10).

### A.5) حالت‌ها (states)

| حالت | رفتار |
|---|---|
| **Loading** | skeleton برای هر کارت؛ هرگز عدد صفر جعلی؛ placeholder خنثی |
| **Empty** | کاربر تازه: موجودی ۰ واقعی + راهنمای «اولین واریز»؛ تمایز «۰ واقعی» از «در حال بارگذاری» |
| **Error** | کارت مستقل fail می‌شود (degrade)؛ پیام canonical + دکمه‌ی «تلاش مجدد»؛ قیمت stale ≠ خطا |
| **Success** | پس از اقدام، toast + به‌روزرسانی خوش‌بینانه‌ی کارت مرتبط، سپس reconcile با BFF |

### A.6) حریم خصوصی داده‌ی مالی حساس

- قابلیت **مخفی‌سازی موجودی** (چشم/toggle) که در `Device Session` محلی نگه‌داری می‌شود (نه سرور).
- هیچ موجودی/شماره‌کارت در `localStorage` ماندگار نشود؛ فقط memory نشست.
- شماره‌کارت/شبا همیشه masked (••• ۱۲۳۴)؛ مقدار کامل فقط در flow تأیید بانک.
- اعداد حساس از screenshot/preview تهی‌سازی نشوند ولی blur اختیاری در حالت مخفی.
- هیچ PII/مبلغ در لاگ سمت کلاینت یا analytics بدون masking.

---

## B) تجربه‌ی تراکنش مشتری

### B.1) تایم‌لاین یکپارچه

یک نمای زمانی واحد که رویدادهای ناهم‌جنس را با مدل مشترک نمایش می‌دهد. هر آیتم: آیکن نوع، عنوان فارسی، مبلغ امضادار (+/−)، وضعیت chip، زمان نسبی، لینک رسید.

منبع: union از `Fiat Wallet Ledger` + `Asset Ledger` (entryها) و سرآیندهای `Trade Order`/`Payment Gateway Transaction`/`Withdrawal Request`. گروه‌بندی منطقی: یک خرید = یک آیتم سرآیند (با legهای FIAT/FEE/ASSET قابل‌بسط در رسید).

### B.2) فیلترها (نگاشت به canonical)

| فیلتر UI | منبع/شرط canonical |
|---|---|
| **واریز (Deposit)** | Fiat `entry_type=DEPOSIT` / `Payment Gateway Transaction` |
| **برداشت (Withdrawal)** | Fiat `entry_type ∈ {WITHDRAWAL, WITHDRAWAL_HOLD}` / `Withdrawal Request` |
| **خرید (Buy)** | `Trade Order.side=BUY` (legها: `TRADE_BUY_DEBIT`, `FEE`, `TRADE_BUY_CREDIT`) |
| **فروش (Sell)** | `Trade Order.side=SELL` (legها: `TRADE_SELL_DEBIT`, `TRADE_SELL_CREDIT`, `FEE`) |
| **کارمزد (Fee)** | `entry_type=FEE` (I-14: همیشه entry جدا) |
| **اصلاح‌برگشتی (Reversal)** | `entry_type=REVERSAL` (`reversal_of` پیوست؛ I-9) |
| **تعدیل (Adjustment)** | `entry_type=ADJUSTMENT` |

### B.3) برچسب وضعیت (state → برچسب فارسی قطعی)

نگاشت canonical (F-1 برای سفارش معامله):

| canonical state | برچسب فارسی | معنی برای کاربر |
|---|---|---|
| `DRAFT` | «پیش‌نویس» | هنوز قیمت قفل نشده |
| `PRICE_LOCKED` | «قیمت قفل‌شده» | منتظر تأیید؛ شمارش معکوس فعال |
| `CONFIRMED` | «در حال تسویه» | تأییدشده، در صف post شدن |
| `SETTLED` | «انجام‌شده» | نهایی و در لجر ثبت شد (I-4) |
| `FAILED` | «ناموفق» | اجرا نشد؛ موجودی تغییری نکرد |
| `CANCELLED` | «لغوشده» | توسط کاربر/سیستم لغو شد |
| `REVERSED` | «برگشت‌خورده» | با entry معکوس اصلاح شد (I-9) |

> نگاشت پرداخت (F-2: INITIATED/PENDING/SUCCEEDED/FAILED/EXPIRED/REFUNDED) و برداشت (F-3: REQUESTED/APPROVED/PROCESSING/PAID/REJECTED/FAILED/REVERSED) با همان اصل «هر state یک برچسب فارسی قطعی» در جدول cross-cutting برچسب‌ها (`002-customer-web-app-ux.md`) نگه‌داری می‌شود؛ هیچ state بدون برچسب نمی‌ماند.

### B.4) صفحه/مودال رسید (Receipt)

هر رسید **باید** نمایش دهد:

| فیلد رسید | منبع canonical |
|---|---|
| شناسه سفارش (order id) | `Trade Order.name` (`TO-.YYYY.-.######`) |
| شناسه مرجع (reference id) | `idempotency_root` / `reference_name` legها |
| اسنپ‌شات قیمت | `Price Snapshot` (`price_per_gram_rial`, `side`, `lock_token`) |
| کارمزد | leg `entry_type=FEE` (مبلغ ریال) |
| مبلغ ناخالص (gross) | `gross_fiat_rial` |
| مبلغ خالص (net) | `net_asset_base`/مبلغ ریالی خالص |
| مقدار دارایی | Asset leg `signed_amount` (نمایش g/mg) |
| زمان ایجاد | `creation` / `Trade Order` created |
| زمان تسویه | `settled_at` |
| گذارهای وضعیت | از `Audit Log` مرتبط (I-15) — تایم‌لاین state |

رسید فقط‌خواندنی است؛ legهای ledger (FIAT/FEE/ASSET) به‌صورت بسط‌پذیر با `idempotency_key` نمایش داده می‌شوند (شفافیت کامل).

### B.5) نمایش حالت‌های دشوار بدون سردرگمی

- **callback پرداخت ناموفق** (`Payment Gateway Transaction.status=FAILED`): «پرداخت تأیید نشد؛ اگر مبلغ کسر شده، طی X بازمی‌گردد» — بدون اتهام، با مرجع پیگیری. اگر mismatch مبلغ (RRF-06) → پیام بررسی، نه شکست خاموش.
- **انقضای قفل قیمت** (`Price Snapshot.status=EXPIRED` / `PRICE_SNAPSHOT_EXPIRED`): «قیمت منقضی شد؛ دوباره استعلام بگیرید» + دکمه‌ی preview مجدد؛ هیچ کسر موجودی رخ نداده.
- **entry معکوس** (`REVERSAL`): به‌صورت آیتم جدا با برچسب «برگشت تراکنش قبلی» و لینک به تراکنش اصلی (`reversal_of`)؛ هرگز تراکنش اصلی حذف/ویرایش نمی‌شود (I-1/I-9).

---

## C) داشبورد ادمین / مالی (Frappe Desk)

گسترش workspaceهای `003-admin-ux-frappe-desk.md` (Operations / Finance-Treasury / Compliance-KYC / Pricing / Support). همه‌ی اعداد read-only و از لجر/سرویس مشتق‌اند؛ هیچ ادمین balance را تایپ نمی‌کند.

| کارت | محتوا |
|---|---|
| حجم معامله‌ی امروز | تعداد + مبلغ ریالی `Trade Order` SETTLED امروز |
| حجم خرید / فروش | تفکیک `side=BUY` / `side=SELL` |
| کل موجودی ریالی مشتریان | `SUM(signed_amount)` روی `Fiat Wallet Ledger` |
| کل موجودی GOLD18 مشتریان | `SUM(signed_amount)` روی `Asset Ledger` |
| برداشت‌های در انتظار | `Withdrawal Request.status ∈ {REQUESTED, APPROVED, PROCESSING}` |
| callbackهای پرداخت ناموفق | `Payment Gateway Transaction.status=FAILED` (و mismatch مبلغ) |
| سفارش‌های گیرکرده در CONFIRMED | `Trade Order.status=CONFIRMED` با age > آستانه |
| قفل‌های قیمت منقضی | `Price Snapshot.status=EXPIRED` استفاده‌نشده |
| مغایرت‌های reconciliation | `Settlement Batch.status=DISCREPANCY` / گزارش recon (job MVP) |
| Risk Flagهای فعال | `Risk Flag.flag_status ∈ {OPEN, UNDER_REVIEW}` (CRITICAL قرمز) |
| برداشت‌های پرریسک | `Withdrawal Request` مرتبط با `Risk Flag` HIGH/CRITICAL یا مبلغ بالا |
| تاریخچه‌ی به‌روزرسانی قیمت | روند `Price Tick` (mid) + تغییرات spread (`System Config`) |
| آخرین Price Tick / Snapshot | آخرین `Price Tick.mid_price_per_gram_rial` + Snapshotهای فعال |
| جمع کارمزدها | `SUM` روی `entry_type=FEE` (امروز/بازه) |
| entryهای تعدیل (Adjustment) | شمارش/لیست `entry_type=ADJUSTMENT` (هر کدام نیازمند توجیه) |
| entryهای برگشتی (Reversal) | شمارش/لیست `entry_type=REVERSAL` |
| سلامت لجر (Ledger health) | reconciliation داخلی: `SUM` vs `balance_after` cache (I-2/I-3) |
| سلامت index/trigger/invariant | **بعداً** — DB triggers (P2)، `invariant_monitor` (P9)؛ تا آن زمان placeholder «N/A در P1» |

**لینک به DocTypeهای کلیدی:** `Trade Order`، `Fiat Wallet Ledger`، `Asset Ledger`، `Payment Gateway Transaction`، `Withdrawal Request`، `Reconciliation Report` (job MVP / DocType later)، `Risk Flag`، `Price Tick`، `Price Snapshot`، `Audit Log`.

---

## D) Drill-downهای داشبورد ادمین

برای **هر کارت**: منبع، فیلتر، منطق وضعیت، بیننده، اقدام‌کننده، فقط‌خواندنی؟، اقدام Audit لازم، invariant مرتبط.

| کارت | source DocType | filter logic | status logic | بیننده (view) | اقدام‌کننده (act) | read-only | Audit action لازم | invariants |
|---|---|---|---|---|---|---|---|---|
| حجم معامله امروز | `Trade Order` | `creation=today` | `status=SETTLED` | Operations Viewer, Finance Approver, Treasury Officer | — | ✅ | — | I-4, I-10 |
| حجم خرید/فروش | `Trade Order` | today | `side` + `SETTLED` | همان بالا | — | ✅ | — | I-12 |
| کل موجودی ریالی | `Fiat Wallet Ledger` | همه | `SUM(signed_amount)` | Treasury Officer, Finance Approver | — | ✅ (I-1) | — | I-1, I-2 |
| کل موجودی GOLD18 | `Asset Ledger` | همه | `SUM(signed_amount)` | Treasury Officer, Operations Viewer | — | ✅ (I-1) | — | I-1, I-2, I-11 |
| برداشت در انتظار | `Withdrawal Request` | `status ∈ {REQUESTED, APPROVED, PROCESSING}` | F-3 | Finance Approver, Treasury Officer | **approve**=Finance Approver، **dispatch**=Treasury Officer (dual-control) | ❌ (اقدام دارد) | `WITHDRAWAL_APPROVE`/`WITHDRAWAL_DISPATCH` (I-15) | I-8, I-16, RRF-01/08 |
| callback ناموفق | `Payment Gateway Transaction` | `status=FAILED` یا mismatch | F-2 | Treasury Officer, Operations Viewer | refund/بررسی (Finance Approver) | ❌ | `PAYMENT_REFUND`/`DISCREPANCY` (I-15) | RRF-06, I-8 |
| گیرکرده در CONFIRMED | `Trade Order` | `status=CONFIRMED`, age>N | F-1 | Operations Viewer | بررسی/تسویه‌ی سرویس | read-only از Desk | (تسویه از سرویس، Audit خودکار) | I-4, I-7, I-16 |
| قفل قیمت منقضی | `Price Snapshot` | `status=EXPIRED` | — | Pricing Operator, Operations Viewer | — | ✅ | — | I-10, RRF-26 |
| مغایرت recon | `Settlement Batch` / recon job | `status=DISCREPANCY` | — | Finance Approver, Treasury Officer | بررسی (نه نوشتن مستقیم لجر) | read-only لجر | `RECON_DISCREPANCY` (I-15) | I-2, I-3, I-5 |
| Risk Flag فعال | `Risk Flag` | `flag_status ∈ {OPEN, UNDER_REVIEW}` | `severity` رنگ | Compliance Officer, KYC Reviewer | resolve (maker/checker) | ❌ | `RISK_FLAG_RESOLVE` (I-15) | I-15, RRF-23 |
| برداشت پرریسک | `Withdrawal Request`×`Risk Flag` | severity HIGH/CRITICAL یا مبلغ بالا | F-3 + risk | Compliance Officer, Finance Approver | hold/بررسی | ❌ | `WITHDRAWAL_HOLD_REVIEW` (I-15) | I-16, RRF-23 |
| تاریخچه قیمت | `Price Tick` / `System Config` | بازه | mid + spread params | Pricing Operator | تنظیم spread/halt (Pricing/Finance) | ❌ (تغییر پارامتر) | `PRICE_PARAM_CHANGE`/`TRADING_HALT_SET` (I-15) | I-10, RRF-18 |
| آخرین Tick/Snapshot | `Price Tick`/`Price Snapshot` | latest | tick/snapshot | Pricing Operator | ingest tick (Pricing) | ❌ (ingest) | `PRICE_TICK_INGEST` (I-15) | I-10 |
| جمع کارمزد | `Fiat Wallet Ledger` | `entry_type=FEE` بازه | `SUM` | Finance Approver, Treasury Officer | — | ✅ (I-1) | — | I-14 |
| Adjustment | `Fiat/Asset Ledger` | `entry_type=ADJUSTMENT` | لیست | Finance Approver, Compliance Officer | ساخت فقط از سرویس (نه دستی) | read-only از Desk | `ADJUSTMENT_POST` (I-15) | I-1, I-8, I-9 |
| Reversal | `Fiat/Asset Ledger` | `entry_type=REVERSAL` | `reversal_of` پیوست | Finance Approver | reverse سفارش SETTLED (Finance Approver + reason) | read-only لجر | `ORDER_REVERSE` (I-15) | I-9, RRF-03 |
| سلامت لجر | recon داخلی | `SUM` vs `balance_after` | سبز/قرمز | Treasury Officer, Finance Approver, System Manager | — | ✅ | alert اگر مغایرت | I-2, I-3 |
| سلامت trigger/invariant | (P2/P9) | — | — | System Manager | — | ✅ | — | I-1..I-16 (بعداً) |

> قاعده‌ی sمشترک: لجر/Audit از Desk برای **همه** فقط read (I-1، immutability واقعی با DB trigger در P2). هر اقدام مالی از session واقعی Frappe + دقیقاً یک `Audit Log` (I-15). dual-control برداشت: هیچ کاربری هم‌زمان Finance Approver و Treasury Officer نیست (RRF-08).

---

## E) UX ایمنی مالی (جلوگیری از اشتباه)

| مکانیزم | رفتار |
|---|---|
| **confirmation sheet خرید/فروش** | بوتم‌شیت تأیید با خلاصه: مبلغ، مقدار طلا، کارمزد، قیمت قفل، مجموع نهایی — پیش از confirm |
| **نمایش شفاف کارمزد** | کارمزد همیشه جداگانه و قابل‌مشاهده (I-14)؛ «بدون کارمزد پنهان» |
| **شمارش معکوس قفل قیمت** | تایمر زنده روی `Price Snapshot.expires_at`؛ زیر X ثانیه هشدار رنگی |
| **حالت «قیمت منقضی، دوباره استعلام»** | پس از انقضا، دکمه‌ی confirm غیرفعال و جایگزین با «استعلام مجدد» (`PRICE_SNAPSHOT_EXPIRED`) |
| **غیرفعال‌سازی برای KYC ناقص** | CTAها بر اساس `kyc_status`/`kyc_tier` قفل + پیام `KYC_TIER_REQUIRED` |
| **غیرفعال‌سازی برداشت بدون بانک تأییدشده** | برداشت قفل تا `Bank Account.status=VERIFIED` (`BANK_NOT_VERIFIED`) |
| **هشدار تراکنش پرمبلغ** | بالای آستانه‌ی `System Config`، تأیید دوم + یادآوری سقف روزانه (RRF-25) |
| **بدون کارمزد پنهان / عدد مبهم** | هر عدد منبع‌دار و برچسب‌دار؛ «تقریبی» فقط جایی که واقعاً تخمینی است |
| **فرمت یکنواخت اعداد** | همه‌جا طبق بخش G؛ هیچ ناهماهنگی mg/g یا ریال/تومان |
| **وضعیت تراکنش هرگز مبهم** | هر state یک برچسب قطعی (بخش B.3)؛ «نامشخص» ممنوع |

> اصل: UI پیش از هر حرکت پول، نیت کاربر را با اعداد قطعی تأیید می‌گیرد؛ چک قطعی موجودی/قیمت همچنان سمت سرور زیر mutex است (I-8/I-16)، UI صرفاً پیش‌گیرانه است.

---

## F) یادداشت‌های پیاده‌سازی فازی (P3 → P8)

> این سند P1C (spec) است. پیاده‌سازی هیچ بخشی اینجا انجام نمی‌شود. ترتیب اتصال طبق [phase plan](../planning/000-phase-plan.md):

| فاز | چه چیزی از این داشبورد فعال می‌شود |
|---|---|
| **P3** | فقط **ظاهر** داشبورد با **mock data**: چیدمان، کارت‌ها، design system، RTL، حالت‌های loading/empty/error، microcopy. بدون اتصال واقعی. |
| **P4** | اتصال **auth/KYC**: chip وضعیت KYC، gating CTAها بر اساس `kyc_status`/`kyc_tier`، `Bank Account` status، `Device Session`. بدون حرکت پول. |
| **P5** | اتصال **کیف ریالی/پرداخت**: کارت Rial Wallet (derived)، Pending Deposits/Withdrawals، حالت‌های F-2/F-3، HOLD (RRF-01). |
| **P6** | اتصال **موتور قیمت**: Price Strip (buy/sell)، freshness/TTL، ارزش تخمینی طلا، کارت GOLD18، Fee Rule. |
| **P7** | اتصال **خرید/فروش**: CTAهای Buy/Sell، confirmation sheet، قفل قیمت، رسید کامل (legها)، Last Successful/Failed orders. |
| **P8** | اتصال **پشتیبانی/ریسک/رسید/مغایرت‌گیری**: تایم‌لاین کامل تراکنش، رسیدهای بازتولیدی، Risk Flag، نمای reconciliation، داشبورد ادمین (بخش C/D). |

> داشبورد ادمین (C/D) عمدتاً در Frappe Desk است و number cards/workspace آن با اتصال واقعی لجر در P5–P8 پر می‌شود؛ کارت‌های سلامت trigger/invariant در P2/P9 فعال می‌شوند.

---

## G) ضمیمه — فرمت عدد فارسی/RTL (canonical presentation)

- **ریال → تومان:** تقسیم بر ۱۰ فقط در نمایش؛ ذخیره همیشه ریال (BigInt).
- **طلا:** `< 1000 mg → mg`؛ `≥ 1000 mg → g` با حداکثر ۳ رقم اعشار و جداکننده‌ی «٫». تبدیل µg→mg→g فقط با `Asset Product.*_unit_scale` (هیچ ثابت hard-code جز `GRAM_IN_BASE=1_000_000`).
- **ارقام:** فارسی (۰–۹)؛ جداکننده‌ی هزارگان «٬»؛ علامت اعشار «٫».
- **علامت تراکنش:** اعتبار (+) سبز، بدهی (−) خاکستری/قرمز؛ همسو با `signed_amount`.
- **هیچ float برای پول/دارایی** — فرمت‌بندی فقط لایه‌ی presentation است؛ مقدار پایه همیشه integer.
- اعداد تخمینی (ارزش طلا) با پیشوند «تقریبی» و دقت محدود؛ اعداد قطعی (موجودی لجر) بدون ابهام.
