# صندوقچه — Customer Web App (Frontend)

> **وضعیت: P3 — پوسته‌ی وب + design system + داشبورد مالی (mock-only).**
> این اپ فقط **ظاهر و ساختار** را پیاده می‌کند. هیچ اتصال واقعی به Frappe، احراز
> هویت، پرداخت، یا ثبت در دفتر تراکنش وجود ندارد. منبع داده‌ی همه‌ی صفحات،
> لایه‌ی **mock** است (`src/lib/mock/`).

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

محیط: `.env.example` را به `.env.local` کپی کنید. در P3 هیچ‌کدام از مقادیر در زمان
اجرا خوانده نمی‌شوند (mock-only) و فقط مرز Browser → BFF → Frappe را مستند می‌کنند.
هیچ secret یا `.env.local` نباید commit شود.

## چه چیزی mock است (P3)

- **همه‌ی اعداد و موجودی‌ها** ساختگی‌اند (`src/lib/mock/`). موجودی‌ها در مدل به‌صورت
  «مشتق از لجر» نمایش داده می‌شوند ولی در P3 صرفاً ثابت‌اند.
- **خرید/فروش/واریز/برداشت/ارتقاء KYC/تیکت** فقط یک toast نمونه نشان می‌دهند؛
  هیچ اجرا/پرداخت/ثبت واقعی رخ نمی‌دهد.
- **route handlerهای `src/app/api/*`** پاسخ mock را در envelope canonical
  (`{ ok, data, request_id, meta }`) برمی‌گردانند. این‌ها اسکلت BFF‌اند، نه اتصال واقعی.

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
    api/                  # اسکلت BFF (mock envelope)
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
    mock/                 # لایه‌ی داده‌ی mock (تنها منبع P3)
```

## مرز BFF (Browser → Next.js BFF → Frappe)

- `FRAPPE_BASE_URL` و service token فقط **server-side**‌اند (بدون `NEXT_PUBLIC_`) و
  هرگز در bundle مرورگر قرار نمی‌گیرند. (`src/lib/bff/frappeClient.ts` با گارد
  `server-only` و در P3 یک stub است.)
- مرورگر فقط با route handlerهای same-origin (`/api/*`) صحبت می‌کند، نه مستقیم با Frappe.

## چه چیزی در فازهای بعد متصل می‌شود

| فاز | اتصال |
|---|---|
| **P4** | auth/OTP، KYC (شاهکار)، Customer Profile، Bank Account، Device Session؛ gating واقعی CTAها |
| **P5** | کیف ریالی + درگاه پرداخت (Zarinpal) + برداشت (HOLD/dual-control) + reconciliation |
| **P6** | Asset Product GOLD18 + موتور قیمت (buy/sell/TTL) + ارزش تخمینی + Fee Rule |
| **P7** | خرید/فروش e2e (Trade Order F-1 + تسویه‌ی اتمیک ۳-leg) + رسید کامل |
| **P8** | تایم‌لاین کامل، رسیدهای بازتولیدی، Risk Flag، مغایرت‌گیری، داشبورد ادمین (Frappe Desk) |
