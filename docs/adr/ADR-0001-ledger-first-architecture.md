# ADR-0001 — Ledger-First Architecture (no editable balance)

- **وضعیت:** Accepted (v1.1)
- **تاریخ:** P0
- **مرجع:** [Foundation Contract v1.1](../architecture/000-foundation-contract-v1.1.md) §D/§K

## Context
صندوقچه یک محصول مالی است. در یک اپ CRUD ساده، موجودی یک ستون `balance` قابل‌UPDATE است که با race/bug خراب و غیرقابل‌بازسازی می‌شود و ممیزی را ناممکن می‌کند. ما به اعتماد قابل‌اثبات، برگشت‌پذیری و مغایرت‌گیری نیاز داریم.

## Decision
هیچ فیلد balance قابل‌ویرایشی وجود ندارد. دو ledger **immutable / append-only** (`Fiat Wallet Ledger`, `Asset Ledger`) با ستون `signed_amount` منبع حقیقت‌اند؛ موجودی همیشه `derived_balance = SUM(signed_amount)` (Virtual DocField، I-2). اصلاح فقط با entry جدید `REVERSAL` (`reversal_of`، I-9)، هرگز UPDATE/DELETE. هر عملیات atomic (I-13)، idempotent (I-7)، auditable (I-15)، reconcilable.

## Consequences
- (+) ممیزی‌پذیری کامل؛ بازسازی موجودی از تاریخچه؛ DR ساده (restore ledger + reconciliation).
- (+) reversal تمیز به‌جای اصلاح مخرب.
- (−) خواندن موجودی = SUM (نیازمند index `(customer,asset_code)` و cache `balance_after` فقط برای performance، I-3).
- الزام: منطق مالی فقط در Service Layer (ADR وابسته: مدل سه‌لایه).

## Alternatives rejected
- ستون balance قابل‌UPDATE: ساده ولی غیرقابل‌ممیزی و شکننده.
- event-sourcing با store جدا: overkill برای MVP؛ ledger در همان DB کافی است.
