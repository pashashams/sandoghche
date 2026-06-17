# Product 002 — Customer Web App UX (Design System + Pages)

> ارث‌بری از [Foundation Contract v1.1](../architecture/000-foundation-contract-v1.1.md). موبایل‌فرست، فارسی/RTL، مالی-مدرن-مینیمال-قابل‌اعتماد. هیچ منطق مالی در فرانت؛ تبدیل واحد فقط presentation.

## 1) Layout
**تصمیم قطعی:** اپ کاربر = **app-frame مرکزی** (`max-width 480px`، `min-width 320px`، تنها breakpoint `sm:480`؛ بالاتر فقط centering). پنل ادمین جدا و responsive دسکتاپ (`admin-shell`). دلیل: یکپارچگی/ممیزی UIهای مالی، رفتار موبایل‌محور کاربر، سرعت MVP، آینده‌نگری بدون بازنویسی توکن.

## 2) Design Tokens (semantic سه‌لایه: primitive→semantic→component)
- **رنگ:** سفید، مشکی نرم `#0B0B0C`، خاکستری‌های نرم؛ accent **طلایی گرم `gold-500 #C9A227`** فقط برای هویت طلا و CTA معامله (نه برای success/error)؛ نقره‌ای سرد رزرو فاز بعد؛ state: green/red/amber/blue.
- **روشن/تیره:** پیش‌فرض روشن؛ `prefers-color-scheme` + `data-theme`؛ در تیره مشکی خالص ممنوع (`gray-900`)، سایه با border جایگزین.
- **تایپوگرافی:** Vazirmatn (variable، tnum)؛ `line-height` پایه ۱٫۷۵؛ **`letter-spacing:0`** (tracking فارسی = defect). scale: display 28 / h1 22 / h2 18 / body 15 / caption 13 / numeric-xl 34.
- **spacing 4px** (1..12)؛ **radius** sm8/md12/lg16/xl24/full؛ **سایه** xs/sm/md + focus ring؛ **motion** ease-standard، fast120/base200/slow320 (احترام به `prefers-reduced-motion`).

## 3) اعداد مالی فارسی
- نمایش ارقام **فارسی** + جداکننده «٬»؛ ورودی **لاتین** (amount/OTP/PIN/کارت) سپس readback فارسی.
- ریال→**تومان** (نمایش)؛ µg→mg/g طبق آستانه‌ی canonical: **`< 1000 mg → mg`؛ `≥ 1000 mg → g`** (≤۳ اعشار با «٫»). µg خام هرگز نمایش داده نمی‌شود.
- tabular numerals + **bidi-isolation** (`<bdi>`/`dir=ltr`) برای اعداد در متن RTL؛ علامت ±/٪ چسبیده و ایزوله.
- **یک utility واحد** `formatMoney`/`formatAsset` تنها نقطه‌ی تبدیل؛ هر مقدار ارسالی به BFF = integer base_unit با `toLatinDigits`.

## 4) کامپوننت‌های پایه (target لمسی ≥ ۴۴px)
Card (asset با نوار طلایی)، Button/CTA (variant `gold` معامله، loading قفل‌شونده ضد double-submit)، Input، **Amount-Input** (ورودی لاتین، readback فارسی، chip میان‌بر، اعتبارسنجی min/max زنده)، Bottom-Sheet، Tab-Bar پایین، Toast (aria-live)، Skeleton، **Price-Ticker** (نمایشی، برچسب صریح تمایز از snapshot)، **Confirmation Sheet** (کارمزد جدا، countdown)، PIN/OTP Input.

## 5) الگوهای State
loading=Skeleton (نه spinner تمام‌صفحه)؛ empty=دعوت‌کننده+CTA؛ error=پیام فارسی ساده+«تلاش دوباره» (هرگز stack/کد خام)؛ success=خلاصه+مسیر بعدی. **optimistic فقط غیرمالی**؛ موجودی/معامله همیشه از پاسخ سرور (pending state صریح، نه عدد خوش‌بینانه).

## 6) a11y / RTL
ریشه `dir=rtl lang=fa`؛ اعداد LTR درون `<bdi>`؛ focus ring همیشه مرئی؛ کنتراست متن ≥4.5:1 (طلا فقط CTA/سطح بزرگ)؛ target ≥۴۴px؛ price-ticker `aria-live=polite` با throttle؛ نتایج مالی `aria-live=assertive`؛ واحد کامل برای SR («تومان»، نه «ت»)؛ احترام به reduced-motion؛ اقدامات اصلی در نیمه‌ی پایین (تک‌دستی).

## 7) Per-Page Specs (هدف / CTA / stateها / ریسک UX)

| مسیر | هدف | CTA | نکات کلیدی |
|---|---|---|---|
| `/app` | shell، session، KYC banner، route guard | — | KYC ناقص: قفل نرم با توضیح «چه قفل است و چرا» |
| `/app/home` | نمای کلی + قیمت + میان‌بر | خرید/فروش | «ارزش تقریبی لحظه» با disclaimer؛ عدد قیمت بدون لرزش layout |
| `/app/buy` | F-1 buy کامل | دریافت قیمت→تأیید خرید | countdown UI را قفل می‌کند؛ روی snapshot منقضی فقط «دریافت قیمت جدید»؛ ضد double-charge (idempotency)؛ preview فقط قیمت منجمد |
| `/app/sell` | F-1 sell (معکوس) | دریافت قیمت→تأیید فروش | «فروش همه» با موجودی دقیق؛ payout از snapshot |
| `/app/wallet` | موجودی + شارژ + برداشت + pending | شارژ/برداشت | هیچ افزایش نمایشی قبل از پست ledger؛ تفکیک واریز/برداشت؛ refresh برای deposit pending |
| `/app/assets` | موجودی طلا + ارزش روز + تاریخچه | خرید/فروش | ارزش تقریبی vs قطعی؛ نمایش هوشمند mg/g |
| `/app/orders` | تاریخچه/وضعیت Trade Order | — | badge منطبق status؛ tooltip REVERSED |
| `/app/transactions` | نمای read-only دو ledger | صدور رسید | signed_amount با علامت+رنگ+برچسب؛ `balance_after` «محاسباتی»؛ تفکیک ریالی/طلا |
| `/app/kyc` | wizard مرحله‌ای + Shahkar | شروع/ارسال | provider pluggable؛ حالت PENDING صریح |
| `/app/profile` | پروفایل + Bank Account | افزودن حساب | موبایل verified غیرقابل‌ویرایش مستقیم |
| `/app/security` | Device Session + فعالیت اخیر | خروج از همه | confirm modal |
| `/app/support` | FAQ + تماس (تیکت پایه) | تماس/ثبت تیکت | دسترسی همیشگی از منو |
| `/app/delivery`,`/transfer`,`/gift-cards` | placeholder «به‌زودی» | — | خارج tab-bar (later) |

## 8) Navigation (Bottom Tab-Bar، RTL، اولین تب راست)
خانه / دارایی‌ها / **خرید-فروش (مرکز برجسته FAB)** / کیف پول / بیشتر (منو: سفارش‌ها، تراکنش‌ها، KYC، پروفایل، امنیت، پشتیبانی). در جریان حساس پس از price-lock، tab-bar dim/قفل با تأیید خروج. تب با عمل قفل‌شده + KYC ناقص → badge قفل + هدایت به `/app/kyc`.

## 9) جدول واحد برچسب فارسی (cross-cutting، RRF)

**status (Trade Order):** DRAFT=پیش‌نویس، PRICE_LOCKED=در انتظار تأیید، CONFIRMED=در حال تسویه، SETTLED=تکمیل‌شده، FAILED=ناموفق، CANCELLED=لغوشده، REVERSED=برگشت‌خورده.

**entry_type:** DEPOSIT=شارژ کیف پول، WITHDRAWAL=برداشت، WITHDRAWAL_HOLD=رزرو برداشت، TRADE_BUY_DEBIT=پرداخت بابت خرید طلا، TRADE_SELL_CREDIT=دریافت بابت فروش طلا، TRADE_BUY_CREDIT=افزایش طلا (خرید)، TRADE_SELL_DEBIT=کاهش طلا (فروش)، FEE=کارمزد، REVERSAL=اصلاح/برگشت، ADJUSTMENT=اصلاح سیستمی.

## 10) microcopy & tone
آرام/قابل‌اعتماد/شفاف؛ بدون فوریت کاذب؛ بدون وعده‌ی سود (ریسک تنظیمی)؛ شکست امن مالی؛ تفکیک کارمزد و قیمت اطلاعاتی/قفل‌شده؛ ترجمه‌ی اصطلاحات canonical به فارسی روان با معنای ثابت.
