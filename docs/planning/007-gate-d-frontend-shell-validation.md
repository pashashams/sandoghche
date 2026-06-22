# Planning 007 — Gate D (`FRONTEND_SHELL_READY`) Validation

> ارث‌بری از [Foundation Contract v1.1](../architecture/000-foundation-contract-v1.1.md) و
> [phase plan](000-phase-plan.md) (ردیف P3). این سند **گزارش اعتبارسنجی** پایان P3
> است: پوسته‌ی وب مشتری + design system + اسکلت BFF + داده‌ی **mock-only**.
> مرتبط: [004-financial-dashboard-spec](../product/004-financial-dashboard-spec.md)،
> [002-customer-web-app-ux](../product/002-customer-web-app-ux.md)،
> [006-api-boundary-bff](../architecture/006-api-boundary-bff.md).

## 0) محدوده‌ی P3 (مطابق phase plan)

> **Deliverables:** Next.js shell RTL + design system + BFF skeleton (envelope/error-map) + mock.
> **DoD/Gate:** `SHELL_READY`؛ **عدم leak `FRAPPE_BASE_URL` در bundle**.
> **عمداً انجام‌نمی‌شود:** اتصال واقعی Frappe، auth واقعی، حرکت پول.

محل پیاده‌سازی: [`apps/frontend`](../../apps/frontend) — هیچ تغییری در سرویس‌های لجر P2
یا schema P1 انجام نشد.

## 1) Stack

- **Next.js 15 (App Router)** · **React 19** · **TypeScript (strict, `noUncheckedIndexedAccess`)**
- **Tailwind v4** (توکن‌ها با `@theme` در `globals.css`)
- **ESLint** (`next/core-web-vitals` + `next/typescript`)
- **Vazirmatn** (variable، self-hosted via `@fontsource-variable/vazirmatn` — آفلاین‌پذیر)
- ریشه `dir=rtl lang=fa`؛ app-frame مرکزی ۴۸۰px (تصمیم 002 §1).

## 2) Design system (اثبات 002 §2–§6 / 004 §G)

- **توکن سه‌لایه** (primitive→semantic→component) در `globals.css`: سفید/مشکی‌نرم
  `#0B0B0C`/خاکستری‌های نرم + accent **طلایی `#C9A227`** فقط برای هویت طلا و CTA معامله
  (هرگز success/error)؛ state سبز/قرمز/امبر/آبی؛ تم تیره بدون مشکی خالص.
- **تایپوگرافی:** Vazirmatn، `letter-spacing:0`، `tnum`، scale display/h1/h2/body/caption/numeric-xl.
- **فرمت عددی canonical** (`lib/format.ts`، تنها نقطه‌ی تبدیل): ریال→تومان (÷۱۰ نمایشی)،
  µg→mg/g با آستانه‌ی `< 1000mg`، ارقام فارسی، جداکننده‌ی «٬»، اعشار «٫»، bidi-isolation با `<bdi>`.
- **primitiveها:** Card (نوار طلایی asset)، Button/CTA (`gold` + قفل ضد double-submit)، Input،
  **Amount-Input** (ورودی لاتین/readback فارسی/chip/min-max)، Bottom-Sheet، **Confirmation Sheet**
  (کارمزد جدا + countdown)، Tab/Filter، Chip، **StatusBadge**، Skeleton، Toast (aria-live)،
  **PriceFreshnessRing** (signature؛ TTL زنده)، EmptyState/ErrorState، EyeToggle (privacy).
- **a11y/RTL:** focus ring مرئی، target ≥۴۴px، `aria-live` برای قیمت/نتیجه، reduced-motion، واحد کامل برای SR.

## 3) صفحات پیاده‌شده (mock-only)

| مسیر | محتوا |
|---|---|
| `/` | ریدایرکت → `/app/home` |
| `/app` | ریدایرکت → `/app/home` |
| `/app/home` | **داشبورد مالی کامل** (بخش ۴) |
| `/app/buy`,`/app/sell` | جریان دو-مرحله‌ای preview→confirm + قفل قیمت + countdown + confirmation sheet (نمونه) |
| `/app/wallet` | کیف ریالی (derived/قابل‌خرج) + شارژ/برداشت (sheet) + واریز/برداشت‌های اخیر |
| `/app/assets` | موجودی GOLD18 + ارزش تخمینی + تاریخچه‌ی معاملات طلا |
| `/app/orders` | تاریخچه‌ی Trade Order + badge وضعیت (شامل REVERSED) |
| `/app/transactions` | **تایم‌لاین یکپارچه** + ۷ فیلتر canonical + رسید (بخش ۵) |
| `/app/kyc` | wizard مرحله‌ای + وضعیت صریح |
| `/app/profile` | پروفایل masked + حساب‌های بانکی |
| `/app/security` | Device Session + خروج از همه |
| `/app/support` | FAQ + ثبت تیکت (نمونه) |

## 4) داشبورد `/app/home` — انطباق با 004 §A

پوشش کامل کارت‌ها: Portfolio Value (تقریبی)، Price Strip (buy/sell + freshness ring + TTL زنده)،
CTA Row با **gating صریح** (KYC/risk/asset/bank → پیام canonical)، Rial Wallet (derived + قابل‌خرج + رزرو)،
GOLD18 Balance (g/mg + ارزش تخمینی)، Pending Strip (سفارش/واریز/برداشت)، آخرین معامله‌ی موفق،
Recent Activity (۵ ردیف + لینک)، «نیازمند توجه» (ناموفق/برگشت‌خورده)، و **ریزنوشته‌ی اعتماد**:
«قیمت تا چند ثانیه معتبر است»، «موجودی‌ها از دفتر تراکنش محاسبه می‌شوند»، «برداشت‌ها پس از بررسی انجام می‌شوند».
حالت‌های Loading (Skeleton)/Empty (۰ واقعی)/Error (پیام canonical + retry) موجودند؛ privacy (مخفی‌سازی موجودی، memory-only) پیاده شد.

## 5) تجربه‌ی تراکنش — انطباق با 004 §B

تایم‌لاین یکپارچه با مدل مشترک؛ فیلترهای canonical
(Deposit/Withdrawal/Buy/Sell/Fee/Reversal/Adjustment)؛ برچسب وضعیت قطعی فارسی برای هر state
(`lib/labels.ts`)؛ **رسید فقط‌خواندنی** با بسط legهای FIAT/FEE/ASSET و `referenceKey`؛
مدیریت شفاف موارد دشوار: پرداخت ناموفق، انقضای قفل قیمت، و reversal با لینک به تراکنش اصلی.

## 6) مرز BFF (اسکلت، 006)

- envelope canonical `{ ok, data, request_id, meta }` + error-map فارسی (`lib/bff/envelope.ts`، `labels.ts`).
- route handlerها: `GET /api/wallet/balance`،`/api/price/current`،`/api/orders`،
  `/api/transactions`،`/api/profile/me` — پاسخ mock در envelope.
- `frappeClient.ts` **server-only** (گارد `window`) + stub؛ `FRAPPE_BASE_URL`/token بدون `NEXT_PUBLIC_`.
- `apiClient.ts` سمت مرورگر same-origin (Browser→BFF)، نه مستقیم Frappe.

## 7) مدل‌های دامنه (canonical-aligned)

`AssetProduct`, `PriceSnapshot`/`PriceQuote`, `TradeOrder` (+`LedgerLeg`/`EntryType`),
`TransactionItem`, `WalletSummary`, `AssetBalance`, `KycStatus`, `WithdrawalRequest`,
`PaymentGatewayTransaction`, `RiskFlagSummary` — همه‌ی enumها عیناً canonical
(`src/lib/types/index.ts`). پول/دارایی همیشه integer در base unit؛ float ممنوع.

## 8) دستورها و نتایج (Quality Gates)

| دستور | نتیجه |
|---|---|
| `npm install` | ✅ ۳۲۸ package، exit 0 |
| `npm run typecheck` (`tsc --noEmit`) | ✅ بدون خطا |
| `npm run lint` (`next lint`) | ✅ `No ESLint warnings or errors` |
| `npm run build` (`next build`) | ✅ Compiled successfully؛ ۱۶ route تولید شد |
| smoke (`next start`) | ✅ `/app/home` → `200` + `<html lang="fa" dir="rtl">`؛ `/` → `307`؛ `/api/*` → envelope mock |
| **leak `FRAPPE_BASE_URL` در bundle** | ✅ صفر occurrence «frappe» در `.next/static` |

## 9) تأییدها

- **داده فقط mock است:** هیچ اتصال واقعی Frappe/auth/PSP/KYC/ledger؛ همه از `src/lib/mock/`.
- **هیچ feature از P4–P8 پیاده نشد:** auth/OTP، KYC provider، حرکت پول، settlement، رسید بازتولیدی واقعی،
  داشبورد ادمین — همگی فقط **مستند به‌عنوان later** (README §«فازهای بعد»).
- **هیچ فایل backend/P2 تغییر نکرد:** فقط `apps/frontend/**` افزوده شد + این سند + به‌روزرسانی README ریشه.
- **هیچ secret/`.env.local` commit نشد:** `.env.example` فقط placeholder؛ `.gitignore` با `!.env.example`.

## 10) نتیجه‌ی Gate

**Gate D / `FRONTEND_SHELL_READY` — ✅ احراز شد.**

پوسته‌ی وب مشتری، design system مالی RTL، داشبورد `/app/home` بر اساس 004، تجربه‌ی تراکنش،
و اسکلت BFF با envelope canonical همگی mock-only ساخته و سبز شدند؛ `FRAPPE_BASE_URL` در bundle
مرورگر leak نمی‌شود. آماده برای **P4** (Identity: OTP/KYC/Profile/Bank/Device Session).
