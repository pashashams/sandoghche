# Product 000 — Product Blueprint

> ارث‌بری از [Foundation Contract v1.1](../architecture/000-foundation-contract-v1.1.md).

## 1) صندوقچه چیست

پلتفرم **سرمایه‌گذاری خرد در دارایی‌های پشتوانه‌دار**؛ MVP فقط `GOLD18`. کاربر با کیف ریالی خرید/فروش طلا می‌کند و موجودی‌اش در `Asset Account` نگه‌داری می‌شود، بدون نگهداری فیزیکی. جوهره‌ی تمایز: **اعتماد قابل‌اثبات** — هر ریال و میکروگرم تا یک entry قابل‌ردیابی است.

| مشکل کاربر | راه‌حل |
|---|---|
| سرمایه‌گذاری خرد ممکن نیست | خرید با مبلغ دلخواه از `min_order_base=100,000 µg`؛ خطای گرد ≤ ارزش ۱ µg |
| نقدشوندگی پایین | فروش لحظه‌ای با `Price Snapshot` + واریز فوری |
| ریسک نگهداری فیزیکی | پشتوانه‌ی متمرکز (`Custody Vault`، MVP placeholder) |
| بی‌اعتمادی به موجودی | `derived_balance = SUM(signed_amount)` روی ledger immutable (I-2) |
| کارمزد/قیمت مبهم | کارمزد جدا (I-14)؛ قیمت از snapshot منجمد (I-10) |

## 2) Persona

**«سمیرا، ۲۹، پس‌اندازکننده‌ی موبایل‌محور»** — ۲۵–۳۸ ساله، ماهانه ۲–۱۰ میلیون تومان مازاد، طلا را امن می‌داند، موبایل‌محور (اندروید غالب)، بی‌حوصله نسبت به فرم طولانی، نیازمند **امنیت و شفافیت**. درد: ترس از بلوکه‌شدن پول، نفرت از کارمزد پنهان.

Personaهای ثانویه (در radar، نه MVP): کاربر محافظه‌کار که تحویل فیزیکی می‌خواهد؛ کاربر فعال که auto-invest می‌خواهد.

## 3) Scope

**In-Scope (MVP):** OTP+Shahkar، احراز کارت/شبا، کیف ریالی + شارژ Zarinpal، خرید/فروش GOLD18، موجودی مشتق، برداشت، پنل ادمین، فید قیمت دستی + snapshot، گزارش مغایرت‌گیری read-only.

**Out-of-Scope (reserved، نباید پیاده شود):** `Transfer Order`, `Gift Card Product`, `Physical Delivery Request`, `Auto Invest Plan`, `Proof Of Reserve Report`, `B2B Account`, `SILVER999`/`COIN_EMAMI`, TIER_3، double-entry حسابداری.

## 4) تفاوت با کپی ساده‌ی Milli

| محور | کپی CRUD | صندوقچه |
|---|---|---|
| موجودی | ستون `balance` قابل‌UPDATE | `SUM(signed_amount)` روی ledger immutable (I-2) |
| منطق مالی | داخل controller | فقط Service Layer (اصل ۲) |
| اصلاح | UPDATE/DELETE | فقط `REVERSAL` (I-9) |
| ممیزی | پراکنده/غایب | `Audit Log` اجباری (I-15) |
| قیمت | tick زنده هنگام تسویه | `Price Snapshot` منجمد (I-10) |
| توسعه | hard-code طلا | asset-agnostic (یک رکورد Asset Product) |
| اتمیک بودن | پست جداگانه | تک‌تراکنش (I-13) |

## 5) Competitive Benchmark Findings (الگوهای محصولی، بدون ادعای آماری)

| الگو | درس |
|---|---|
| دو قیمت با spread | spread در snapshot؛ کارمزد جدا و شفاف (I-14) |
| خرید با مبلغ/مقدار | هر دو به یک هسته‌ی محاسباتی canonical |
| کیف ریالی داخلی | `fiat_wallet` مشتق از Fiat Wallet Ledger |
| KYC مرحله‌ای | TIER_0/1/2؛ سخت‌گیری در نقطه‌ی برداشت |
| قفل کوتاه قیمت | `lock_price → PRICE_LOCKED` با snapshot منقضی |
| برداشت فقط به حساب خودی | `Withdrawal Request` فقط به Bank Account VERIFIED |
| تحویل فیزیکی فاز بالاتر | عمداً out-of-scope؛ معماری custody آماده |
| نمایش موجودی دو-واحدی | مقدار از derived_balance؛ ارزش لحظه‌ای فقط presentation |

## 6) Risk Register

| دسته | ریسک | کاهش |
|---|---|---|
| تنظیمی | عدم قطعیت مجوز | providerها pluggable؛ بدون اتصال hard-code |
| AML | پول‌شویی | Risk Flag + maker/checker + برداشت خودی |
| یکپارچگی مالی | double-posting | idempotency + DB unique + RRF-01/02 holds |
| قیمت | نوسان بین lock/settle | snapshot + TTL + expire→FAILED (I-10) |
| همزمانی | race موجودی | mutex Balance Lock + atomic (I-13) |
| نشت | leak FRAPPE_BASE_URL | BFF؛ Frappe در شبکه‌ی خصوصی |
| اعتماد | ترس بلوکه/کارمزد پنهان | شفافیت ledger؛ کارمزد جدا؛ پیام شکست امن |
