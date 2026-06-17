# Product 003 — Admin UX (Frappe Desk)

> ارث‌بری از [Foundation Contract v1.1](../architecture/000-foundation-contract-v1.1.md). پنل ادمین = Frappe Desk (responsive دسکتاپ، جدا از app-frame کاربر). DocType controllerها هیچ منطق مالی ندارند؛ Desk صرفاً پنجره‌ی مشاهده/عملیات اداری است.

## 1) نقش‌های Canonical (RRF-06)
`System Manager` (فقط زیرساخت)، `Compliance Officer`، `KYC Reviewer`، `Treasury Officer`، `Finance Approver`، `Pricing Operator`، `Support Agent`، `Operations Viewer`، `Service Account`. (`Customer` نقش Desk نیست.)

## 2) Workspaceها (separation در سطح navigation + permission)

| Workspace | نقش‌ها | DocTypeهای محوری | KPI / Number Cards |
|---|---|---|---|
| **Operations** | Operations Viewer, Service Account | Trade Order, Customer Profile, Asset Account, (read ledgers) | سفارش امروز، SETTLED/FAILED امروز، گیرکرده در CONFIRMED (age>N)، نرخ تبدیل، حجم ریالی |
| **Finance / Treasury** | Treasury Officer, Finance Approver | Fiat Wallet Ledger, Payment Gateway Transaction, Withdrawal Request, Settlement Batch, Reconciliation Report | کل موجودی ریالی (SUM)، DEPOSIT امروز، برداشت در انتظار approve، در PROCESSING، کارمزد امروز (SUM FEE)، **batchهای DISCREPANCY (قرمز)**، آخرین recon delta (هدف ۰) |
| **Compliance / KYC** | Compliance Officer, KYC Reviewer | KYC Verification, Risk Flag, Customer Profile, Audit Log, Bank Account | KYC در انتظار، KYC FAIL امروز، Risk Flag OPEN، **CRITICAL فعال (قرمز)**، مشتریان HIGH/BLOCKED، رویداد حساس امروز |
| **Pricing** | Pricing Operator | Asset Product, Price Tick, Price Snapshot, Fee Rule (read) | آخرین mid، سن آخرین Tick (stale alert)، تعداد Tick امروز، Snapshot منقضی استفاده‌نشده، Fee Rule فعال، روند قیمت |
| **Support** | Support Agent | Support Ticket, Customer Profile (read), Trade Order (read) | تیکت OPEN/PENDING، میانگین زمان حل، priority بالا |

## 3) Separation of Duties

| قاعده | پیاده‌سازی |
|---|---|
| **Dual-control برداشت** | `approve` (Finance Approver) ≠ `dispatch` (Treasury Officer)؛ هر دو از `frappe.session.user` (RRF-08)؛ هیچ کاربری هر دو نقش |
| **ledger فقط ماشینی** | هیچ نقش انسانی write روی ledger؛ فقط `Service Account` (بدون login تعاملی، API key محدود) |
| **Audit مصون از همه** | حتی System Manager فقط read؛ immutability واقعی با **DB trigger** (RRF-09) نه permission |
| **تفکیک نرخ از اجرا** | Finance Approver نرخ/limit تعریف می‌کند ولی ledger نمی‌نویسد؛ Treasury اجرا می‌کند ولی نرخ تعیین نمی‌کند |
| **Compliance بدون قدرت مالی** | می‌تواند مسدود کند (Risk Flag CRITICAL) ولی پول جابه‌جا نمی‌کند |
| **Pricing بدون دسترسی موجودی** | فقط قیمت/محصول/کارمزد |
| **Support بدون نوشتن مالی** | فقط read برای troubleshooting |

ماتریس کامل نقش×توانایی و فیلدهای تفصیلی DocTypeها: `../architecture/004-frappe-architecture.md` §۲/§۷ و Foundation §J.

## 4) عملیات ادمین حساس (همه با Audit Log، I-15)
- `reverse` سفارش SETTLED (Finance Approver + reason + چک موجودی زیر mutex، RRF-03) → reversal entry (I-9).
- `approve`/`dispatch` برداشت (dual-control، از session).
- `refund` deposit (با چک موجودی، RRF-03).
- تغییر `Fee Rule`/`System Config`/spread/halt → Audit (`PRICE_PARAM_CHANGE`/`TRADING_HALT_SET`/`CONFIG_CHANGE`).
- `Risk Flag` resolve (maker/checker).

> مسیر ادمین از **session واقعی Frappe** استفاده می‌کند (نه الگوی trusted-actor BFF که فقط برای کاربر نهایی است). هیچ اقدام ادمین نباید balance را مستقیم تایپ کند؛ فقط entry جدید با reference/reason.

## 5) Immutability در Desk
ledger/audit: نقش‌های write/delete/cancel/amend برای **همه** حذف؛ `on_update`/`on_trash`/`on_cancel` → throw؛ + DB trigger. کاربر هرگز دکمه‌ی Delete/Cancel روی ledger نمی‌بیند. اصلاح فقط با `REVERSAL`/`ADJUSTMENT`.
