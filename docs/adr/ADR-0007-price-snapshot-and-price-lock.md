# ADR-0007 — Price Snapshot & Price Lock

- **وضعیت:** Accepted (v1.1)
- **تاریخ:** P0
- **مرجع:** [003-price-engine.md](../architecture/003-price-engine.md)، Foundation §K (I-10)، RRF-16/17/18/26

## Context
settlement باید قطعی و ممیزی‌پذیر باشد؛ نمی‌توان از قیمت زنده (که هر لحظه تغییر می‌کند) برای تسویه استفاده کرد، وگرنه کاربر و پلتفرم در معرض arbitrage و ابهام‌اند. بازبینی انسجام سه تعریف متناقض از `Price Snapshot` پیدا کرد (single / dual buy-sell / directional).

## Decision
- **سه نقش جدا:** `Price Tick` (mid خام، append-only) / `live_quote` (Redis، نمایشی، TTL کوتاه) / `Price Snapshot` (منجمد، immutable، settlement فقط از آن — I-10).
- **`Price Snapshot` جهت‌دار (canonical، RRF-16):** `side` + `price_per_gram_rial` (نهاییِ جهت‌دار که settlement می‌خواند) + provenance منجمد (`mid_price_per_gram_rial`, `spread_bps_applied`, `markup_flat_applied`, `source_price_tick`, `fee_*_applied`) + `lock_token` (unique) + `status` (LOCKED/CONSUMED/EXPIRED).
- **قیمت دستی mid (RRF-17):** ادمین فقط `mid_price_per_gram_rial` وارد می‌کند؛ buy/sell مشتق با spread bps در `System Config` (RRF-18): `buy=mid+floor(mid·bps_buy/10000)+markup`، `sell=mid−ceil(mid·bps_sell/10000)−markup`. buy/sell هرگز دستی (کنترل ضدتقلب).
- **price-lock:** در preview یک snapshot با `expires_at = locked_at + lock_ttl_seconds` ساخته می‌شود؛ confirm قبل از انقضا = همان قیمت؛ بعد = `expire→FAILED` + re-preview. رابطه‌ی **۱:۱** snapshot↔order (unique روی `trade_order` + `LOCKED→CONSUMED` زیر mutex، RRF-26).
- سه پنجره‌ی زمانی: `price_ttl` (نمایش) / `lock_ttl` (قفل) / `max_tick_age` (سن مجاز).
- emergency halt دو فلگ مستقل؛ هر تغییر قیمت یک Audit Log.

## Consequences
- (+) settlement قطعی و audit-able تا قیمت خام (`source_price_tick`)؛ I-10 تضمین می‌شود.
- (+) تغییر بعدی spread روی snapshotهای موجود اثر ندارد (پارامترها منجمدند).
- (+) provider آینده فقط mid می‌دهد؛ سوییچ بدون بازنویسی هسته.
- (−) دو لایه rounding (ساخت buy/sell + تبدیل مبلغ↔مقدار) → باید invariant کرانه‌ی انحراف و «known rounding residual» تست شود.
- (−) GC job برای snapshotهای LOCKED منقضی لازم است.

## Alternatives rejected
- استفاده از tick زنده در settlement: نقض I-10، arbitrage، عدم ممیزی.
- snapshot دو-قیمتی (buy+sell): settlement نمی‌داند کدام بخواند؛ جهت‌دار صریح‌تر است (RRF-16).
- ورود دستی buy/sell: امکان دستکاری قیمت معامله بدون رد در پارامترها.
