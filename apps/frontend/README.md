# صندوقچه — Customer Web App (Frontend)

> **وضعیت: پایان P4 + P5A sandbox wallet.**
> اپ اکنون مرز BFF واقعی برای auth/OTP/KYC/profile/bank/device، داده‌های read مالی،
> quote preview، و wallet deposit/withdraw sandbox دارد. حالت mock/dev همچنان
> پیش‌فرض و قابل نگهداری است (`NEXT_PUBLIC_USE_MOCK_DATA=true`).

Next.js (App Router) · TypeScript · Tailwind v4 · RTL فارسی · موبایل‌فرست (app-frame ۴۸۰px).

منبع طراحی و قرارداد:
- [docs/product/004-financial-dashboard-spec.md](../../docs/product/004-financial-dashboard-spec.md) — داشبورد `/app/home`
- [docs/product/002-customer-web-app-ux.md](../../docs/product/002-customer-web-app-ux.md) — design system + per-page
- [docs/architecture/006-api-boundary-bff.md](../../docs/architecture/006-api-boundary-bff.md) — مرز BFF

## اجرا (Run)

```bash
cd apps/frontend
npm install
npm run dev        # http://localhost:3000  → ریدایرکت به /app/home
```

دستورهای دیگر:

```bash
npm run build      # بیلد production
npm run start      # اجرای بیلد
npm run typecheck  # tsc --noEmit
npm run lint       # next lint (ESLint)
```

محیط: `.env.example` را به `.env.local` کپی کنید. برای حالت واقعی Frappe باید
`IDENTITY_BACKEND=frappe`، `NEXT_PUBLIC_USE_MOCK_DATA=false` و مقادیر server-only
`FRAPPE_*`/`REDIS_URL` تنظیم شوند. هیچ secret یا `.env.local` نباید commit شود.

## mock/dev در برابر Frappe

- **mock mode** (`NEXT_PUBLIC_USE_MOCK_DATA=true`) داده‌های demo/static را از
  `src/lib/mock/` نگه می‌دارد و برای توسعه UI مناسب است؛ پول واقعی یا ledger واقعی
  شبیه‌سازی نمی‌شود.
- **Frappe mode** (`IDENTITY_BACKEND=frappe` و `NEXT_PUBLIC_USE_MOCK_DATA=false`)
  route handlerهای `src/app/api/*` را از طریق BFF server-side به Frappe وصل می‌کند.
- **P5A wallet sandbox**: شارژ کیف پول `deposit/start` + `deposit/verify` را از
  sandbox PSP adapter می‌گیرد و برداشت فقط `Withdrawal Request` + `WITHDRAWAL_HOLD`
  می‌سازد. payout واقعی و buy/sell settlement هنوز پیاده نشده‌اند.

## ساختار

```
src/
  app/
    layout.tsx            # ریشه: dir=rtl lang=fa، فونت Vazirmatn، توکن‌ها
    globals.css           # design tokens (Tailwind v4 @theme) + keyframes
    page.tsx              # / → /app/home
    app/                  # پوسته‌ی مشتری (app-frame + bottom nav)
      layout.tsx          # frame ۴۸۰px + ToastProvider + Balance privacy
      home/ buy/ sell/ wallet/ assets/ orders/
      transactions/ kyc/ profile/ security/ support/
    api/                  # BFF route handlers (mock or Frappe-backed)
      wallet/balance/ price/current/ orders/ transactions/ profile/me/
  components/
    ui/                   # primitiveها: Card, Button, Badge, Money, Input,
                          # BottomSheet, Skeleton, States, Toast, PriceFreshnessRing…
    layout/               # Headers, BottomNav, BalanceVisibility
    dashboard/            # کارت‌های /app/home
    transactions/         # تایم‌لاین، ردیف، فیلتر، رسید
    trade/  wallet/  kyc/  # جریان‌های خرید/فروش، کیف پول، احراز
  lib/
    types/                # مدل‌های دامنه (canonical-aligned)
    format.ts             # تنها نقطه‌ی فرمت اعداد مالی (ریال/تومان، µg→mg/g، فارسی)
    labels.ts             # نگاشت برچسب فارسی canonical (status/entry_type/error)
    portfolio.ts          # محاسبه‌ی ارزش تخمینی/پرتفوی (presentation)
    bff/                  # envelope, apiClient (Browser→BFF), frappeClient (server-only stub)
    mock/                 # لایه‌ی داده‌ی mock/dev
```

## مرز BFF (Browser → Next.js BFF → Frappe)

- `FRAPPE_BASE_URL` و service token فقط **server-side**‌اند (بدون `NEXT_PUBLIC_`) و
  هرگز در bundle مرورگر قرار نمی‌گیرند. (`src/lib/bff/frappeClient.ts` با گارد
  `server-only` محافظت شده است.)
- مرورگر فقط با route handlerهای same-origin (`/api/*`) صحبت می‌کند، نه مستقیم با Frappe.

## چه چیزی در فازهای بعد متصل می‌شود

| فاز | اتصال |
|---|---|
| **P4** | auth/OTP، KYC (شاهکار)، Customer Profile، Bank Account، Device Session؛ gating واقعی CTAها |
| **P5A** | کیف ریالی sandbox: PSP adapter mock/sandbox، واریز idempotent، برداشت HOLD، audit/risk mismatch |
| **P5B+** | PSP production hardening، payout/dual-control، reconciliation کامل |
| **P6** | Asset Product GOLD18 + موتور قیمت (buy/sell/TTL) + ارزش تخمینی + Fee Rule |
| **P7** | خرید/فروش e2e (Trade Order F-1 + تسویه‌ی اتمیک ۳-leg) + رسید کامل |
| **P8** | تایم‌لاین کامل، رسیدهای بازتولیدی، Risk Flag، مغایرت‌گیری، داشبورد ادمین (Frappe Desk) |
