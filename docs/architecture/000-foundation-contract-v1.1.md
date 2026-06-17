# Foundation Contract — قرارداد مرجع پلتفرم «صندوقچه» (v1.1، Canonical)

| | |
|---|---|
| **نسخه** | 1.1 |
| **وضعیت** | Canonical — منبع واحد حقیقت |
| **منبع** | طرح تأییدشده `C:\Users\asus\.claude\plans\lead-platform-cosmic-kettle.md` |
| **دامنه‌ی MVP** | فقط `GOLD18` (طلای ۱۸ عیار آب‌شده) + کیف ریالی + خرید/فروش + پنل ادمین + لجرها |

> **قاعده‌ی اصلی:** این سند **منبع واحد حقیقت برای نام‌گذاری و قواعد** است. هر بخش/سند دیگر باید **عیناً** از همین identifierها، stateها، entry_typeها، roleها و invariantها استفاده کند. هر انحراف یک **defect** محسوب می‌شود.
>
> **توافق نگارشی:** نام DocType با Title Case و فاصله (`Trade Order`)؛ نام field/value/enum با `snake_case`/`UPPER_SNAKE`؛ identifierهای کد همیشه انگلیسی.

---

## A) Glossary — واژگان دامنه

| فارسی | Canonical English | Identifier | تعریف |
|---|---|---|---|
| پروفایل مشتری | Customer Profile | `Customer Profile` | هویت کاربر؛ مالک walletها/accountها (مشتق). |
| کیف پول ریالی | Fiat Wallet | `fiat_wallet` (مفهومی) | موجودی ریالی؛ بدون DocType؛ مشتق از Fiat Wallet Ledger. |
| حساب دارایی | Asset Account | `Asset Account` | container per (customer, asset_code). |
| لجر ریالی | Fiat Ledger Entry | `Fiat Wallet Ledger` | سطر append-only ریالی. |
| لجر دارایی | Asset Ledger Entry | `Asset Ledger` | سطر append-only دارایی. |
| سفارش معامله | Trade Order | `Trade Order` | خرید/فروش با state machine F-1. |
| محصول دارایی | Asset Product | `Asset Product` | تعریف انتزاعی دارایی (asset-agnostic). |
| تیک قیمت | Price Tick | `Price Tick` | mid خام از فید (append-only). |
| اسنپ‌شات قیمت | Price Snapshot | `Price Snapshot` | قیمت منجمدِ یک سفارش (immutable، settlement فقط از آن). |
| دسته‌ی تسویه | Settlement Batch | `Settlement Batch` | گروه‌بندی برای reconciliation. |
| قفل موجودی | Balance Lock | `Balance Lock` | ردیف mutex per customer (همزمانی). |
| خزانه | Custody Vault | `Custody Vault` | محل نگهداری پشتوانه (MVP placeholder). |
| نشست دستگاه | Device Session | `Device Session` | session/دستگاه فعال. |
| کلید ایدمپوتنسی | Idempotency Key | `idempotency_key` | شناسه‌ی یکتای عملیات (DB-unique). |
| مغایرت‌گیری | Reconciliation | `Reconciliation Report` | تطبیق ledger با منبع بیرونی (job MVP). |
| کارمزد | Fee | `Fee Rule` | قاعده‌ی کارمزد نسخه‌دار. |
| تراکنش درگاه | Payment Gateway Transaction | `Payment Gateway Transaction` | تلاش شارژ از PSP. |
| برداشت | Withdrawal Request | `Withdrawal Request` | درخواست انتقال ریال به بانک. |
| پرچم ریسک | Risk Flag | `Risk Flag` | نشانه‌ی AML/fraud. |
| دفتر ممیزی | Audit Log | `Audit Log` | لاگ append-only عملیات حساس. |
| موجودی مشتق | Derived Balance | `derived_balance` | `SUM(signed_amount)` (Virtual، ذخیره‌نشده). |
| واحد پایه | Base Unit | `base_unit` | کوچک‌ترین واحد ذخیره (GOLD18: micro-gram). |

**نام‌های Reserved (خارج MVP — نباید با نام دیگری ساخته شوند):** `Transfer Order`, `Gift Card Product`, `Physical Delivery Request`, `Auto Invest Plan`, `Proof Of Reserve Report`, `B2B Account`, `Inventory Movement` (DocType moves to later)، asset codes آتی `SILVER999`/`COIN_EMAMI`.

---

## B) Asset Product Model — انتزاع دارایی واحد

هسته فقط با `asset_code` و `base_unit` کار می‌کند؛ افزودن نقره/سکه/کارت‌هدیه = یک رکورد `Asset Product` + آداپتور price_source، **بدون بازنویسی هسته**.

| field | type | GOLD18 (MVP) |
|---|---|---|
| `asset_code` | Data (PK, UPPER_SNAKE, read-only پس از create) | `GOLD18` |
| `display_name` | Data | «طلای ۱۸ عیار آب‌شده» |
| `asset_class` | Select | `PRECIOUS_METAL` |
| `quote_unit` | Data | `GRAM` |
| `base_unit` | Data | `MICROGRAM` |
| `base_unit_scale` | Int | `1000000` |
| `display_unit` | Data | `MILLIGRAM` |
| `display_unit_scale` | Int | `1000` |
| `purity` | Int | `750` |
| `is_tradable` | Check | `1` |
| `is_custodial` | Check | `1` |
| `min_order_base` | BigInt | `100000` (۱۰۰ mg) |
| `max_order_base` | BigInt | `500000000` (۵۰۰ g) |
| `price_source` | Data | `REF_GOLD_FEED` |
| `premium_model` | JSON | `null` در MVP |
| `is_active` | Check | `1` |

هسته هرگز به `purity`/`premium_model` وابسته نیست (فقط presentation/pricing).

---

## C) واحد، دقت و Rounding Rules

| دارایی | base_unit | ذخیره | نمایش |
|---|---|---|---|
| ریال | `RIAL` | integer BigInt | تومان (÷۱۰) |
| طلا GOLD18 | `MICROGRAM` (µg) | integer BigInt | `< 1000 mg → mg`؛ `≥ 1000 mg → g` (≤۳ اعشار با «٫») |

`GRAM_IN_BASE = 1_000_000`. **هیچ float هرگز برای پول/دارایی.** تبدیل واحد فقط از `*_unit_scale` در `Asset Product` (هیچ ثابت hard-code جز مستندسازی `GRAM_IN_BASE`).

| تبدیل | جهت | ذی‌نفع |
|---|---|---|
| ریال → طلا (BUY) | `FLOOR` | پلتفرم؛ residual در wallet می‌ماند |
| طلا → ریال (SELL) | `FLOOR` روی gross | پلتفرم؛ خطا ≤ ۱ ریال |
| محاسبه‌ی fee | `ROUND_HALF_UP` → integer ریال | — |
| ساخت buy از mid | `FLOOR` روی جزء spread | پلتفرم |
| ساخت sell از mid | `CEIL` روی جزء spread | پلتفرم |
| نمایش µg→mg، ریال→تومان | فقط presentation | — |

> **چرا micro-gram؟** قیمت به ازای گرم بیان می‌شود و مبالغ بزرگ‌اند؛ گرانولاریتی mg خطای انباشتی می‌دهد. با µg (۱۰۰۰× ریزتر) خطای هر معامله ≤ ارزش ۱ µg و کاملاً audit-pذیر است. جزئیات و نمونه‌های عددی: `001-financial-ledger-model.md`.

---

## D) Ledger Model

دو لجر **immutable / append-only**: `Fiat Wallet Ledger` (`asset_code=RIAL`) و `Asset Ledger` (`asset_code` غیرریالی).

**فیلدهای canonical هر entry:**

| field | نوع | توضیح |
|---|---|---|
| `customer` | Link → Customer Profile | مالک. |
| `account` | Fiat: Data=`fiat_wallet` / Asset: Link→Asset Account | **تفاوت نوع عمدی** (مستند، تا در DocType JSON یکسان‌سازی اشتباه نشود). |
| `asset_code` | Data/Link | I-11. |
| `signed_amount` | BigInt (signed) | `+` credit / `−` debit. |
| `entry_type` | Select | بخش F. |
| `reference_doctype` / `reference_name` | Data | سند مولد (I-5). |
| `idempotency_key` | Data (**unique index**, <140ch) | I-7. |
| `reversal_of` | Link → self | برای REVERSAL (I-9). |
| `balance_after` | BigInt (cache only) | I-3؛ فقط زیر mutex نوشته می‌شود؛ هرگز source of truth. |
| `posting_datetime` | Datetime | زمان ثبت. |

```
derived_balance(customer, asset) = COALESCE(SUM(signed_amount), 0)
  FROM <ledger> WHERE customer = :c AND asset_code = :asset
```

- موجودی همیشه مشتق است (I-2). فیلدهای derived = **Virtual DocField** (`is_virtual=1`)، هرگز persist نمی‌شوند.
- reversal = entry جدید با `signed_amount = −original.signed_amount` و `reversal_of = original.name` (I-9).

---

## E) Idempotency Keys — جدول واحد (Canonical)

| عملیات | legها | کلیدها |
|---|---|---|
| خرید (BUY) | 3 | `TO:{order}:FIAT`, `TO:{order}:FEE`, `TO:{order}:ASSET` |
| فروش (SELL) | 3 | `TO:{order}:ASSET`, `TO:{order}:FIAT`, `TO:{order}:FEE` |
| شارژ (DEPOSIT) | 1 | `PG:{gateway}:{authority}` |
| برداشت (WITHDRAWAL) | 1 hold + 1 | `WR:{name}:HOLD`, `WR:{name}:FIAT` (root = `WR:{name}`) |
| Reversal | 1/leg | `REV:{original_entry_name}` |
| KYC / Bank | per-attempt | `KYC:{customer}:{national_id}`, `BANK:{customer}:{iban}`, `BANK_VERIFY:{bank_account}` |

**مدل:** UNIQUE index سطح DB ضامن نهایی است؛ اما «no-op موفق» باید با **existence-check قبل از insert (زیر mutex) + catch IntegrityError** پیاده شود (نه اتکای صرف به unique). idempotent replay باید **همه‌ی legها** را اتمیک چک کند (هر سه کلید موجود یا هیچ؛ «بعضی موجود» = خطای integrity) و state واقعی فعلی را با فلگ `idempotent_replay=true` برگرداند.

---

## F) entry_type های Canonical

| ledger | entry_typeها |
|---|---|
| Fiat Wallet Ledger | `DEPOSIT`, `WITHDRAWAL`, `WITHDRAWAL_HOLD`, `TRADE_BUY_DEBIT`, `TRADE_SELL_CREDIT`, `FEE`, `REVERSAL`, `ADJUSTMENT` |
| Asset Ledger | `TRADE_BUY_CREDIT`, `TRADE_SELL_DEBIT`, `REVERSAL`, `ADJUSTMENT` |

> `WITHDRAWAL_HOLD` در v1.1 اضافه شد (رفع double-spend برداشت — RRF-01).

---

## G) Error Codes — جدول واحد (Canonical)

| `code` | HTTP | پیام فارسی |
|---|---|---|
| `UNAUTHENTICATED` | 401 | «لطفاً ابتدا وارد شوید.» |
| `CSRF_INVALID` | 403 | «نشست شما نامعتبر است؛ صفحه را تازه کنید.» |
| `KYC_TIER_REQUIRED` | 403 | «برای این عملیات باید احراز هویت را تکمیل کنید.» |
| `RISK_BLOCKED` | 403 | «به دلیل بررسی‌های امنیتی، این عملیات موقتاً ممکن نیست.» |
| `INSUFFICIENT_FIAT_BALANCE` | 422 | «موجودی ریالی شما کافی نیست.» |
| `INSUFFICIENT_ASSET_BALANCE` | 422 | «موجودی طلای شما کافی نیست.» |
| `AMOUNT_OUT_OF_RANGE` | 422 | «مبلغ/مقدار سفارش خارج از محدوده‌ی مجاز است.» |
| `ASSET_NOT_TRADABLE` | 422 | «خرید/فروش این دارایی فعلاً مقدور نیست.» |
| `PRICE_SNAPSHOT_EXPIRED` | 409 | «قیمت منقضی شده؛ لطفاً دوباره استعلام بگیرید.» |
| `INVALID_STATE_TRANSITION` | 409 | «این عملیات در وضعیت فعلی مجاز نیست.» |
| `BANK_NOT_VERIFIED` | 422 | «ابتدا یک حساب بانکی تأییدشده اضافه کنید.» |
| `PSP_VERIFY_FAILED` | 502 | «پرداخت ناموفق بود یا تأیید نشد.» |
| `RATE_LIMITED` | 429 | «تعداد درخواست‌ها زیاد است؛ کمی بعد دوباره تلاش کنید.» |
| `IDEMPOTENT_REPLAY` | 200 | (خطا نیست؛ پاسخ اصلی با state فعلی) |
| `UPSTREAM_UNAVAILABLE` | 503 | «سرویس موقتاً در دسترس نیست.» |
| `VALIDATION_ERROR` | 422 | «اطلاعات ورودی نامعتبر است.» |
| `INTERNAL_ERROR` | 500 | «خطای غیرمنتظره‌ای رخ داد.» |

> تفکیک `INSUFFICIENT_FIAT_BALANCE` / `INSUFFICIENT_ASSET_BALANCE` تصمیم v1.1 است (RRF-05). traceback خام هرگز به کاربر نمی‌رود.

---

## H) State Machines (خلاصه — جزئیات: `002-state-machines.md`)

- **F-1 Trade Order:** `DRAFT → PRICE_LOCKED → CONFIRMED → SETTLED` (+ `FAILED`/`CANCELLED`/`REVERSED`).
- **F-2 Payment Gateway Transaction:** `INITIATED → PENDING → SUCCEEDED|FAILED|EXPIRED` (+ `REFUNDED`).
- **F-3 Withdrawal Request:** `REQUESTED → APPROVED → PROCESSING → PAID` (+ `REJECTED`/`FAILED`/`REVERSED`).
- **Risk Flag:** `OPEN → UNDER_REVIEW → CLEARED | CONFIRMED_FRAUD`.

هر transition: فقط طبق جدول مجاز (I-6)؛ دقیقاً یک `Audit Log` (I-15).

---

## I) Roles — مجموعه‌ی Canonical (Frappe Desk)

`System Manager` (فقط زیرساخت)، `Compliance Officer`، `KYC Reviewer`، `Treasury Officer`، `Finance Approver`، `Pricing Operator`، `Support Agent`، `Operations Viewer`، `Service Account` (کاربر سیستمی Service Layer، بدون login تعاملی).

- `Customer` = actor کاربر نهاییِ نگاشته‌شده از BFF؛ **نقش Desk نیست**. چون همه‌ی requestها با service token می‌آیند، Frappe همه را Service Account می‌بیند؛ **scope هر کاربر در Service Layer بر اساس actor فیلتر می‌شود، نه User Permission فریپ** (RRF-19).
- **Dual-control:** هیچ کاربری همزمان `Finance Approver` و `Treasury Officer` نیست (RRF-08). `approved_by`/`dispatched_by` همیشه server-side از `frappe.session.user`.

---

## J) DocType Catalog — Canonical (v1.1)

| DocType | هدف | immutable؟ | naming | فاز |
|---|---|---|---|---|
| `Customer Profile` | هویت؛ مالک walletها | Editable | `CUST-.#####` | MVP |
| `KYC Verification` | نتیجه‌ی هر تلاش احراز | Immutable per attempt (submit) | `KYC-.YYYY.-.#####` | MVP |
| `Bank Account` | کارت/شبای احرازشده | Editable (status) | `BANK-.#####` | MVP |
| `Fiat Wallet Ledger` ★ | دفتر ریالی | **Immutable** (uuid autoname) | uuid | MVP |
| `Asset Account` | container per (customer,asset) | Editable | `AACC-.#####` | MVP |
| `Asset Ledger` ★ | دفتر دارایی | **Immutable** (uuid autoname) | uuid | MVP |
| `Asset Product` | تعریف دارایی | Editable (asset_code قفل) | `field:asset_code` | MVP |
| `Price Tick` ★ | mid خام (append-only via hook+trigger، **نه submit**) | Immutable | uuid | MVP |
| `Price Snapshot` ★ | قیمت منجمد جهت‌دار | Immutable (submit) | `PSN-.YYYY.-.######` | MVP |
| `Trade Order` | سفارش + F-1 (**غیر-submittable**) | status-driven | `TO-.YYYY.-.######` | MVP |
| `Fee Rule` | کارمزد نسخه‌دار | Editable نسخه‌دار | `FEE-.#####` | MVP |
| `Payment Gateway Transaction` | شارژ PSP + F-2 | Editable (status) | `PG-.YYYY.-.######` | MVP |
| `Withdrawal Request` | برداشت + F-3 | Editable (status) | `WR-.YYYY.-.######` | MVP |
| `Settlement Batch` | reconciliation (Dynamic Link) | status-driven | `STB-.YYYY.-.#####` | MVP |
| `Balance Lock` ★ | mutex per customer | mutex row | `customer` | MVP |
| `Audit Log` ★ | لاگ append-only | **Immutable** | `AUD-.YYYY.-.#######` | MVP |
| `Risk Flag` | AML/fraud | status-driven | `RF-.YYYY.-.#####` | MVP |
| `Device Session` ★ | session/دستگاه | status-driven | `DSN-.YYYY.-.#####` | MVP |
| `System Config` | تنظیمات (Single) | Editable (Audit) | Single | MVP |
| `Custody Vault` | خزانه | Editable | `VAULT-.###` | **MVP placeholder** |
| `Inventory Movement` ★ | حرکت فیزیکی | Immutable | uuid | **later** |
| `Reconciliation Report` | تطبیق | Immutable per run | `REC-.YYYY.-.#####` | **job MVP / DocType later** |
| `Support Ticket` | پشتیبانی | status-driven | `TKT-.YYYY.-.######` | **پایه MVP** |

(فیلدهای تفصیلی هر DocType: `004-frappe-architecture.md` و `003-admin-ux-frappe-desk.md`.)

---

## K) Financial Invariants (I-1 … I-16)

| # | Invariant |
|---|---|
| I-1 | ledgerها immutable (no update/delete/cancel) — L1 docstatus + L2 permission + L3 controller hook **+ DB trigger** (RRF-09). |
| I-2 | `balance = SUM(signed_amount)`؛ هیچ balance ذخیره‌شده‌ی قابل‌ویرایش (derived = Virtual). |
| I-3 | `balance_after` فقط cache؛ `== SUM up-to`؛ فقط زیر mutex نوشته می‌شود. |
| I-4 | هیچ `SETTLED` بدون مجموعه‌ی کامل ledger و بالعکس. |
| I-5 | هر ledger entry یک `reference` معتبر دارد. |
| I-6 | فقط transitionهای مجاز جدول؛ هرکدام دقیقاً یک Audit Log. |
| I-7 | هر عملیات idempotent (DB-unique + existence-check + replay-all-legs). |
| I-8 | هیچ موجودی منفی غیرمجاز؛ در MVP **هیچ استثناء** (reverse/adjustment/refund هم رعایت می‌کنند). |
| I-9 | اصلاح فقط با reversal entry، نه حذف. |
| I-10 | settlement فقط از `Price Snapshot` منجمد؛ هر SETTLED دقیقاً یک snapshot. |
| I-11 | هر entry تک‌ارز/تک‌دارایی (Fiat=RIAL؛ Asset≠RIAL). |
| I-12 | conservation: جمع کسرها = مبلغ کامل؛ اختلاف فقط rounding ≤ ارزش ۱ µg. |
| I-13 | settlement اتمیک (یک تراکنش DB، یا همه یا هیچ). |
| I-14 | کارمزد همیشه entry جدا با `entry_type=FEE`. |
| I-15 | هر عملیات حساس دقیقاً یک Audit Log (در همان تراکنش). |
| **I-16** | موجودی قابل‌خرج = `derived_balance − active_reservations` (CONFIRMED-فعال + `WITHDRAWAL_HOLD`ها)؛ چک قطعی فقط زیر mutex در settle/dispatch (RRF-01/02). |

---

## L) Resolved Review Findings — ۲۶ یافته‌ی بازبینی متخاصمِ حل‌شده

> سه بازبینی متخاصم (مدل مالی / صحت Frappe v15 / انسجام بین‌بخشی) این نقص‌ها را پیدا کردند. همه در v1.1 بسته شده‌اند. این جدول **بخشی از قرارداد** است.

### L.1) سوراخ‌های مدل مالی

| کد | مشکل | تصمیم v1.1 |
|---|---|---|
| **RRF-01** | double-spend برداشت: hold در derived_balance نبود. | entry `WITHDRAWAL_HOLD` در `request` (کلید `WR:{name}:HOLD`)؛ در `dispatch` آزاد و `WITHDRAWAL` پست؛ در `reject`/`bank_fail` reversal. |
| **RRF-02** | race confirm/settle: دو CONFIRMED از یک موجودی settle. | چک قطعی I-8 فقط در `settle` زیر mutex؛ `available = derived_balance − active_reservations` (I-16). |
| **RRF-03** | reverse/refund بدون چک موجودی → منفی. | زیر mutex چک می‌شود؛ اگر منفی، reject + مسیر ADJUSTMENT مستند + Risk Flag. |
| **RRF-04** | double-entry کارمزد ناقص / تناقض ۳-leg. | **MVP single-sided fee**: فقط FEE entry منفی روی کاربر؛ درآمد ضمنی؛ settlement همیشه ۳ leg؛ double-entry به فاز accounting بعد. |
| **RRF-05** | drift کد خطا (`INSUFFICIENT_BALANCE`). | جدول canonical (بخش G)؛ تفکیک FIAT/ASSET. |
| **RRF-06** | مبلغ DEPOSIT آلوده. | DEPOSIT = مبلغ **verifyشده‌ی سرور-به-سرور PSP**؛ mismatch → Risk Flag + discrepancy. |
| **RRF-07** | idempotent replay با state ناسازگار. | replay همه‌ی legها را اتمیک چک؛ state واقعی + `idempotent_replay=true`؛ BFF «settle تازه» نشان نمی‌دهد اگر REVERSED/FAILED. |
| **RRF-25** | سقف روزانه کور به CONFIRMED. | سقف روی `SETTLED + CONFIRMED-فعال`، زیر mutex settle. |
| **RRF-26** | snapshot reuse. | unique روی `Price Snapshot.trade_order` + `LOCKED→CONSUMED` زیر mutex (۱:۱). |

### L.2) صحت Frappe v15

| کد | مشکل | تصمیم v1.1 |
|---|---|---|
| **RRF-08** | dual-control قابل‌جعل از payload. | `approved_by`/`dispatched_by` server-side from session؛ نابرابری در dispatch؛ منع نقش دوگانه. |
| **RRF-09** | docstatus/permission immutability را تضمین نمی‌کند (`db_set`/`db.sql` دور می‌زنند). | **DB trigger (BEFORE UPDATE/DELETE)** روی `tabFiat Wallet Ledger`, `tabAsset Ledger`, `tabAudit Log`, `tabPrice Tick`, `tabPrice Snapshot`, `tabInventory Movement` با `SIGNAL SQLSTATE`. |
| **RRF-10** | `SUM(...) FOR UPDATE` بی‌معنا. | `Balance Lock` row per customer به‌عنوان advisory mutex (`for_update=True`)؛ SUM بدون FOR UPDATE. |
| **RRF-11** | باگ نام savepoint. | `savepoint("settle")` … `rollback(save_point="settle")` (یکسان). |
| **RRF-12** | «no-op موفق» روی unique خودکار نیست. | existence-check قبل از insert + catch IntegrityError → AlreadyProcessed؛ key < 140ch. |
| **RRF-13** | naming series `tabSeries` برای ledger پرحجم = lock contention. | `Fiat/Asset Ledger` و `Price Tick` با **uuid autoname** (نه tabSeries)؛ `asset_code` read-only پس از create؛ ریست سالانه‌ی counter مستند. |
| **RRF-14** | فیلد derived اگر persist شود → منبع موازی. | همه‌ی derivedها **Virtual DocField**؛ `balance_after` جدا (persist+immutable، زیر mutex). |
| **RRF-15** | تناقض Trade Order submittable vs on_submit. | **غیر-submittable** + `on_update` guard با `frappe.flags.in_financial_service` (per-request، در `finally` پاک). |
| **RRF-19** | User Permission اعمال نمی‌شود (همه Service Account). | scope در Service Layer بر اساس actor؛ مستند + تست. |
| **RRF-20** | Settlement Batch child polymorphic. | **Dynamic Link** (`reference_doctype`+`reference_name`) یا دو child table. |
| **RRF-21** | Audit عملیات مسدودشده با rollback پاک می‌شود. | لاگ تلاش مسدودشده در **تراکنش مستقل** (commit جدا/job). |

### L.3) انسجام بین‌بخشی

| کد | موضوع | تصمیم canonical v1.1 |
|---|---|---|
| **RRF-16** | شکل `Price Snapshot` (سه تعریف). | مدل **جهت‌دار**: `side` + `price_per_gram_rial` + provenance (`mid_price_per_gram_rial`, `spread_bps_applied`, `markup_flat_applied`, `source_price_tick`, `fee_*_applied`) + `lock_token` + `status`. settlement فقط `price_per_gram_rial`. |
| **RRF-17** | نام فیلد `Price Tick`. | `mid_price_per_gram_rial` (ادمین فقط mid). |
| **RRF-18** | مدل spread. | bps در `System Config`: `spread_bps_buy`/`spread_bps_sell`/`markup_flat_rial_per_gram`. |
| **RRF-22** | فیلدهای `Fee Rule`. | `fee_code`, `asset_code`, `side`(BUY/SELL/BOTH), `fee_model`(PERCENT/FLAT/TIERED), `fee_bps`, `fee_flat_rial`, `min_fee_rial`, `max_fee_rial`, `fee_basis`(FEE_IN/FEE_ON_TOP), `rounding`(ثابت ROUND_HALF_UP), `valid_from`, `valid_to`, `is_active`. |
| **RRF-23** | enumهای `Risk Flag`. | `flag_status`{OPEN,UNDER_REVIEW,CLEARED,CONFIRMED_FRAUD}؛ `flag_type`{AML,FRAUD,VELOCITY,AMOUNT_SPIKE,NEW_DEVICE,IBAN_MISMATCH,MULTI_ACCOUNT,SANCTIONS,MANUAL}؛ `severity`{LOW,MEDIUM,HIGH,CRITICAL} (BLOCKING→CRITICAL؛ HIGH/CRITICAL مسدودکننده). |
| **RRF-24** | KYC tier/status. | ۳ tier MVP (TIER_0/1/2؛ TIER_3 later)؛ `kyc_tier` Virtual derived؛ `kyc_status`{UNVERIFIED,PENDING,VERIFIED,REJECTED,SUSPENDED}. |
| (اضافی) | helper علامت سقف | `signed_to_magnitude(entry_type)` canonical. |
| (اضافی) | حالت پاسخ PENDING | `kyc/submit` و `bank/verify` حالت `PENDING_REVIEW` دارند. |
| (اضافی) | برچسب فارسی | جدول cross-cutting واحد در `002-customer-web-app-ux.md`. |
| (اضافی) | actor trust | service token در vault + rotation + HMAC(actor) + IP allowlist. |

---

## M) MVP vs Later — مرزبندی صریح

**MVP (تا پایان P9 = `MVP_SHIPPABLE`):** OTP login + Shahkar، احراز کارت/شبا، کیف ریالی + شارژ Zarinpal، خرید/فروش `GOLD18`، موجودی مشتق، برداشت ریالی، پنل ادمین، فید قیمت دستی + snapshot، گزارش مغایرت‌گیری read-only.

**Later (نباید در MVP پیاده شود):** نقره/سکه (`SILVER999`/`COIN_EMAMI`)، `Transfer Order`، `Gift Card Product`، `Physical Delivery Request` + `Custody Vault`/`Inventory Movement` کامل، `Auto Invest Plan`، `B2B Account`، `Proof Of Reserve Report`، TIER_3، double-entry حسابداری کارمزد، multi-PSP routing، HA/multi-region پیشرفته.

## N) آنچه فعلاً نباید پیاده شود (Documentation Phase)

> این مخزن documentation-only است. تا تأیید gateهای `003-implementation-readiness-gates.md`:
> - هیچ کد بک‌اند/سرویس، هیچ DocType JSON، هیچ migration/patch.
> - هیچ اسکلت Frappe app یا Next.js.
> - هیچ Docker/deploy/CI واقعی.
> - هیچ تغییر دیتابیس.

---

## O) Changelog

- **v1.1** — اعمال ۲۶ یافته‌ی بازبینی متخاصم (بخش L)؛ افزودن `WITHDRAWAL_HOLD`، `Balance Lock`، `Device Session`، Invariant I-16، DB-trigger immutability، Price Snapshot جهت‌دار، canonical roles/enums/error-codes/fee-fields. منبع: طرح تأییدشده.
- **v1.0** — Foundation Contract اولیه (خروجی فاز طراحی).
