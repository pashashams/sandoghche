# Product 001 — User Journeys

> ارث‌بری از [Foundation Contract v1.1](../architecture/000-foundation-contract-v1.1.md). همه‌ی موجودی‌ها `derived_balance`؛ هر عملیات idempotent/atomic/auditable؛ قیمت از `Price Snapshot`. stateها از F-1/F-2/F-3.
>
> **قرارداد نمایش ثابت:** ریال integer (نمایش تومان ÷۱۰)؛ طلا µg (نمایش mg/g)؛ هیچ float؛ تبدیل واحد فقط presentation.

## Journey Map + Gating

| # | Journey | Gate | خروجی |
|---|---|---|---|
| J1 | ثبت‌نام/ورود OTP | — | session + Customer Profile |
| J2 | احراز هویت (KYC + Shahkar) | J1 | KYC VERIFIED → TIER_1 |
| J3 | افزودن کارت/شبا + احراز مالکیت | J2 | Bank Account VERIFIED → TIER_2 |
| J4 | شارژ کیف ریالی (درگاه + callback) | J1/J2 | Fiat DEPOSIT |
| J5 | مشاهده قیمت لحظه‌ای | J1 | نمایش Price Tick |
| J6 | خرید طلا (lock→preview→confirm) | J4 | Trade Order SETTLED |
| J7 | جزئیات سفارش قبل از تأیید | داخل J6/J8 | تأیید/لغو |
| J8 | فروش طلا | موجودی طلا>0 | Trade Order SETTLED |
| J9 | برداشت ریالی | J3 + موجودی | Withdrawal Request PAID |
| J10 | تاریخچه تراکنش‌ها | J1 | نمایش ledgerها |
| J11 | وضعیت سفارش‌ها | J1 | نمایش state machine |
| J12 | پروفایل و امنیت | J1 | مدیریت session/امنیت |

**اصل gating:** پیش‌نیاز ناقص = هدایت نرم به تکمیل (progressive disclosure)، نه خطای خشک.

## J1 — ورود OTP
موبایل → «دریافت کد» (rate-limit) → کد ۶ رقمی → verify → ساخت/یافتن Customer Profile + session امن. خطاها: فرمت غلط، OTP اشتباه/منقضی، brute-force (cooldown صعودی)، SMS نرسید (resend 60s)، خطای provider. تلاش‌ها در Audit Log (`OTP_REQUEST`/`OTP_VERIFY_FAIL`). microcopy: «ورود فقط با کد پیامکی؛ هرگز رمز/کارت در پیامک نمی‌خواهیم.»

## J2 — KYC (Tiered + Shahkar)
هر تلاش یک `KYC Verification` immutable. T1 = کد ملی + تطبیق Shahkar (موبایل↔ملی). خطاها: کد ملی نامعتبر (checksum)، Shahkar mismatch («با سیم‌کارت به نام خودتان وارد شوید»)، provider down → `PENDING_REVIEW` (اقدام مالی gated). source of truth = `KYC Verification.status`؛ `kyc_tier` derived.

## J3 — Bank Account + احراز مالکیت
کارت/شبا → validate فرمت (Luhn/IR+۲۴رقم) → provider (نام صاحب‌حساب + کارت→شبا) → تطبیق با هویت KYC → VERIFIED/REJECTED. mismatch → reject (ضد پول‌شویی). microcopy: «برداشت فقط به حساب به نام خودتان تأییدشده.»

## J4 — شارژ (F-2)
مبلغ تومان → init (authority از PSP) → redirect درگاه → callback → **verify سرور-به-سرور** → فقط در موفقیت `DEPOSIT` با کلید `PG:{gateway}:{authority}` و مبلغ **verified** (RRF-06). خطاها: زیر حداقل، پرداخت ناموفق، انصراف، **callback نیامد** (polling/auto-verify)، EXPIRED، کسر شد ولی verify ناموفق (تیکت + «در حال بررسی»). **اصل طلایی:** موجودی فقط پس از verify سرور افزایش می‌یابد. microcopy: «اگر مبلغی کسر شده باشد، یا اضافه می‌شود یا کامل برمی‌گردد؛ هیچ پولی گم نمی‌شود.»

## J5 — قیمت لحظه‌ای
نمایش buy/sell هر گرم (از Price Tick) + زمان به‌روزرسانی + badge تازگی. فید قطع → غیرفعال‌کردن خرید تا تازه‌شدن. تمایز صریح «قیمت اطلاعاتی» از «قیمت قفل‌شده‌ی معامله».

## J6 — خرید (F-1: DRAFT→PRICE_LOCKED→CONFIRMED→SETTLED)
دو ورودی: «با مبلغ» (`qty_base=floor(net·1e6/price)`) یا «با مقدار». مراحل: انتخاب مقدار → `lock_price` (snapshot + countdown) → preview قطعی (مقدار، مبلغ، **کارمزد جدا**، قیمت قفل، تایمر) → `confirm`+`settle` (پست اتمیک ۳ leg). خطاها: خارج بازه، **قیمت منقضی** («دریافت قیمت جدید»)، موجودی ناکافی (CTA شارژ)، settle_fail (rollback، «هیچ مبلغی کسر نشد»)، double-tap (idempotency no-op)، KYC ناکافی. microcopy تأیید + شکست امن (I-13).

## J7 — Order Preview
شیت مشترک buy/sell پس از PRICE_LOCKED: نوع، مقدار طلا، قیمت قفل، مبلغ ناخالص، **کارمزد (FEE جدا، I-14)**، مبلغ خالص، تایمر انقضا. تایمر تمام → غیرفعال تأیید + «گرفتن قیمت جدید». انصراف → `cancel→CANCELLED` (بدون ledger).

## J8 — فروش (F-1، معکوس)
مقدار mg یا «فروش همه» → lock → preview (`gross_rial`، fee، payout) → confirm/settle (ASSET debit + FIAT credit + FEE). خطاها: موجودی طلا ناکافی، قیمت منقضی، زیر حداقل، settle_fail («طلای شما کسر نشد»).

## J9 — برداشت (F-3، با HOLD)
انتخاب مبلغ + حساب VERIFIED → `request` (**WITHDRAWAL_HOLD** پست می‌شود، RRF-01) → بررسی/تأیید (maker/checker، KYC، شبا، بدون Risk Flag مسدود) → `dispatch` (HOLD آزاد + `WITHDRAWAL` پست) → بانک → PAID. `bank_fail` → reversal (موجودی برمی‌گردد). microcopy: «تا پیش از ارسال به بانک مبلغ از کیف کم نمی‌شود؛ اگر واریز نشود کامل برمی‌گردد.» (پشتوانه: HOLD + reversal).

## J10 — تاریخچه
نمای read-only دو ledger + اسناد مولد. تب همه/ریالی/طلا؛ هر ردیف: آیکن `entry_type`، تاریخ، مبلغ signed، مانده‌ی بعد (نمایشی «محاسباتی»)؛ reversal با برچسب «اصلاح/برگشت» + لینک به اصل. microcopy: «هر تراکنش شناسه‌ی یکتا دارد و حذف نمی‌شود؛ اصلاح همیشه تراکنش جدید.» (I-1/I-9).

## J11 — وضعیت سفارش‌ها
نگاشت status → برچسب فارسی (جدول در `002-customer-web-app-ux.md`). REVERSED با tooltip «اصلاح، نه حذف».

## J12 — پروفایل و امنیت
هویت/KYC، Bank Accountها، **Device Session**ها («خروج از این/همه دستگاه»)، فعالیت اخیر (از Audit Log)، اعلان‌ها. حذف حساب فعال → confirm. فعالیت مشکوک (Risk Flag) → ارجاع پشتیبانی.

## اصول cross-cutting microcopy
ترجمه‌ی خطای backend به فارسی ساده؛ شکست امن مالی («هیچ مبلغی کسر/گم نشد»)؛ idempotency نامرئی؛ تفکیک قیمت اطلاعاتی/قفل‌شده؛ تفکیک کارمزد؛ gating نرم؛ شفافیت تغییرناپذیری؛ زبان بدون اتهام.
