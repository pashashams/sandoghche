# ADR-0004 — Integer Money & Asset Units (RIAL + micro-gram)

- **وضعیت:** Accepted (v1.1)
- **تاریخ:** P0
- **مرجع:** [Foundation Contract v1.1](../architecture/000-foundation-contract-v1.1.md) §C، [001-financial-ledger-model.md](../architecture/001-financial-ledger-model.md)

## Context
float برای پول فاجعه است (خطای گرد، عدم تعیین‌پذیری). قیمت طلا به ازای گرم بیان می‌شود و مبالغ ریالی بزرگ‌اند؛ تبدیل مبلغ↔مقدار باید خطای انباشتی صفر و audit-pذیر داشته باشد.

## Decision
**هیچ float برای پول/دارایی.** همه‌ی مقادیر integer در base_unit (BigInt):
- ریال: `RIAL` (integer)؛ نمایش به تومان (÷۱۰) فقط presentation.
- طلا: `MICROGRAM` (µg)؛ `GRAM_IN_BASE = 1,000,000`؛ نمایش mg/g طبق آستانه (`<1000mg→mg`، `≥1000mg→g`، ≤۳ اعشار).

تبدیل واحد فقط از `*_unit_scale` در `Asset Product` (بدون ثابت hard-code). Rounding canonical: ریال→طلا FLOOR؛ طلا→ریال FLOOR روی gross؛ fee ROUND_HALF_UP؛ ساخت buy از mid FLOOR / sell CEIL (همه به نفع پلتفرم). residual ≤ ارزش ۱ µg در wallet می‌ماند (I-12).

## Decision: micro-gram نه milli-gram
با mg، خطای هر تبدیل می‌تواند تا ارزش ۱ mg باشد که در reconciliation انباشته می‌شود. با µg (۱۰۰۰× ریزتر)، خطای هر معامله ≤ ارزش ۱ µg (ناچیز و قابل‌ردیابی). ذخیره همچنان BigInt.

## Consequences
- (+) تعیین‌پذیری کامل، reconciliation تمیز، conservation اثبات‌پذیر (I-12).
- (+) تبدیل به واحد نمایش فقط «پوست» presentation؛ هر مقدار ارسالی به backend = integer base_unit.
- (−) UI باید با یک utility واحد (`formatMoney`/`formatAsset`) تبدیل کند و هرگز محاسبه‌ی مالی client-side نکند.
- نیازمند تست مرزی (BigInt بزرگ‌تر از محدوده‌ی float) برای اثبات عدم نشت float.

## Alternatives rejected
- Decimal/float: ریسک گرد و عدم تعیین‌پذیری.
- milli-gram به‌عنوان base: خطای انباشتی در reconciliation.
