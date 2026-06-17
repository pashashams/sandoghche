# 003 — Price Engine

> ارث‌بری از [Foundation Contract v1.1](000-foundation-contract-v1.1.md). منطق قیمت در Service Layer؛ خروجی (`Price Snapshot`) immutable (I-10).

## 1) سه نقش متمایز

| Object | mutable؟ | طول‌عمر | مصرف |
|---|---|---|---|
| `Price Tick` | append-only (immutable پس از insert) | دائمی (history/audit) | محاسبه‌ی quote، نمودار |
| `live_quote` (مفهومی، Redis cache) | ephemeral | TTL کوتاه (~۳۰s) | نمایش به کاربران |
| `Price Snapshot` | **IMMUTABLE** | دائمی | یک `Trade Order`، settlement (I-10) |

## 2) منبع MVP: ورود دستی mid → Price Tick

ادمین فقط **mid** را وارد می‌کند (`mid_price_per_gram_rial`، RRF-17). buy/sell هرگز دستی (کنترل ضدتقلب).

`Price Tick` (append-only via hook + DB trigger، **نه submit** — RRF-13): `asset_code`, `mid_price_per_gram_rial`(BigInt), `source`(MANUAL/REF_GOLD_FEED), `source_ref`, `entered_by`, `tick_datetime`, `raw_payload`.

قواعد ingest: `mid > 0`؛ هر ورود یک Tick جدید (override با Tick جدید، نه UPDATE)؛ **circuit-breaker** `max_price_jump_pct` (fat-finger → second-admin confirmation)؛ هر insert یک `Audit Log` (`PRICE_TICK_INGEST`).

## 3) مدل Spread/Markup/Fee (RRF-18)

پارامترها در `System Config` (نه Asset Product):

| پارامتر | نمونه | معنی |
|---|---|---|
| `spread_bps_buy` | `150` (۱٫۵٪) | فاصله‌ی buy از mid |
| `spread_bps_sell` | `150` | فاصله‌ی sell از mid |
| `markup_flat_rial_per_gram` | `0` (MVP) | markup ثابت (placeholder سکه/مصنوع) |
| `price_ttl_seconds` | `30` | TTL قیمت زنده (نمایش) |
| `lock_ttl_seconds` | `120` | طول‌عمر price lock |
| `max_tick_age_seconds` | `120` | سن مجاز tick |
| `max_price_jump_pct` | `5` | circuit-breaker |
| `trading_halt_buy` / `trading_halt_sell` | `0` | emergency halt مستقل |

```
BPS_DENOM = 10_000
buy_price  = mid + floor(mid * spread_bps_buy  / BPS_DENOM) + markup_flat_rial_per_gram
sell_price = mid - ceil (mid * spread_bps_sell / BPS_DENOM) - markup_flat_rial_per_gram
```
همه integer، bps برای اجتناب از float. **Spread درآمد ضمنی است و هیچ ledger entry ندارد**؛ Fee همیشه جدا (I-14).

**مثال:** mid=50,000,000، bps=150، markup=0 ⇒ buy=50,750,000، sell=49,250,000 (دهانه ۳٪).

## 4) Price Snapshot — جهت‌دار (RRF-16)

| field | type | توضیح |
|---|---|---|
| `asset_code` | Link → Asset Product | GOLD18 |
| `side` | Select (BUY/SELL) | snapshot جهت‌دار |
| `mid_price_per_gram_rial` | BigInt | mid مبنا (provenance) |
| `price_per_gram_rial` | BigInt | **قیمت نهایی جهت‌دار** که settlement می‌خواند |
| `source_price_tick` | Link → Price Tick | audit chain تا قیمت خام |
| `spread_bps_applied` / `markup_flat_applied` | Int / BigInt | پارامترهای منجمد |
| `fee_rule` / `fee_bps_applied` / `fee_flat_applied` | Link / Int / BigInt | کارمزد منجمد |
| `customer` | Link | مالک lock |
| `trade_order` | Link (nullable تا confirm، unique) | سفارش مصرف‌کننده (۱:۱) |
| `lock_token` | Data (unique) | UUID |
| `locked_at` / `expires_at` | Datetime | `expires_at = locked_at + lock_ttl_seconds` |
| `status` | Select (LOCKED/CONSUMED/EXPIRED) | تنها فیلد قابل‌تغییر (via service + Audit) |

همه‌ی پارامترها در snapshot **منجمد** می‌شوند؛ تغییر بعدی spread روی snapshotهای موجود اثر ندارد. settlement هرگز دوباره spread محاسبه نمی‌کند. unique روی `trade_order` + `LOCKED→CONSUMED` زیر mutex ⇒ رابطه‌ی ۱:۱ (RRF-26).

## 5) سه پنجره‌ی زمانی و Lock

- `price_ttl_seconds` (نمایش) / `lock_ttl_seconds` (قفل preview) / `max_tick_age_seconds` (سن مجاز tick).
- جریان lock: preview → `PriceLockService.lock(customer, asset, side)` (چک halt + tick تازه) → ساخت snapshot (LOCKED, lock_token, expires_at) → بازگشت قیمت + countdown → confirm با همان lock.
- انقضا: snapshot `LOCKED` با `now>expires_at` → `EXPIRED` + Trade Order `expire→FAILED`؛ confirm روی منقضی رد می‌شود؛ GC job هر ۶۰s (idempotent).

## 6) نمایش و refresh (MVP)

- نمایش: `buy_price`/`sell_price` (به تومان)؛ در preview قیمت قفل‌شده‌ی جهت‌دار + countdown.
- **MVP: polling هر `price_ttl_seconds` (۳۰s)** روی endpoint سبک BFF با cache Redis؛ هنگام lock فعال فقط client-side countdown (بدون polling قیمت). **آینده: SSE** (payload یکسان برای مهاجرت بی‌درد).

## 7) Emergency Halt / Override / Audit

- دو فلگ مستقل `trading_halt_buy`/`trading_halt_sell`؛ enforcement در `lock` و precondition `confirm`؛ halt سفارش‌های CONFIRMED در حال settle را متوقف نمی‌کند.
- override فقط روی mid (Tick جدید) یا پارامترها (System Config با Audit)؛ **هرگز** snapshot منجمد یا قیمت دستی buy/sell.
- هر تغییر قیمت دقیقاً یک `Audit Log`: `PRICE_TICK_INGEST`, `PRICE_TICK_OVERRIDE_CONFIRM`, `PRICE_PARAM_CHANGE`, `TRADING_HALT_SET`, `PRICE_LOCK_CREATE/CONSUME/EXPIRE`, `PRICE_SOURCE_SWITCH` (با actor، زمان، old/new).

## 8) Provider آینده

`PriceProvider.fetch_mid(asset) -> MidQuote` (فقط mid، هرگز buy/sell). آداپتور `MANUAL` فعلی؛ سوییچ به `REF_GOLD_FEED` فقط با `System Config.active_price_source` + روشن‌کردن scheduler ingest (بدون بازنویسی هسته). spread/markup همیشه در `PriceComputationService` (مستقل از منبع).
