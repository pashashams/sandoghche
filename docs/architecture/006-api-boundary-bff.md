# 006 — API Boundary & BFF

> ارث‌بری از [Foundation Contract v1.1](000-foundation-contract-v1.1.md). الگو: `Browser → Next.js BFF → Frappe`. BFF یک proxy احرازشده و شکل‌دهنده است، نه لایه‌ی منطق مالی.

## 1) چرا BFF؟

| دلیل | توضیح |
|---|---|
| Secret isolation | `FRAPPE_BASE_URL`/service token فقط server-side (بدون `NEXT_PUBLIC_`)؛ مرورگر فقط همان origin می‌بیند. |
| Attack surface کوچک | Frappe در شبکه‌ی خصوصی؛ تنها سطح عمومی = route handlerهای BFF. |
| Error translation | خطای خام Frappe هرگز به کاربر نمی‌رسد؛ BFF به envelope فارسی ترجمه می‌کند (G). |
| Data minimization | فقط فیلدهای لازم؛ حذف فیلدهای حساس/داخلی. |
| Idempotency/rate-limit choke point | متمرکز در BFF. |

## 2) دو مرز اعتماد

```
Browser ─(httpOnly opaque session cookie + X-CSRF-Token)─▶ BFF
BFF ─(Authorization: token key:secret + X-Sandoghche-Actor + HMAC(actor) + IP allowlist)─▶ Frappe
```

- **مرز ۱ (Browser↔BFF):** session opaque (Redis server-side؛ cookie فقط pointer)؛ CSRF double-submit؛ rotation؛ idle+absolute TTL. session store: `customer_profile`, `frappe_token`, `csrf_token`, `kyc_tier`, `risk_blocked`.
- **مرز ۲ (BFF↔Frappe):** service identity (`api_key:api_secret` یک system user محدود)؛ actor در header؛ **Frappe علاوه بر token یک HMAC(actor) + IP allowlist چک می‌کند** (RRF actor-trust). token rotation با الگوی dual-secret. هیچ‌گاه token/secret به کلاینت نمی‌رود.

## 3) Idempotency در مرز (RRF-07)

| لایه | مکانیزم |
|---|---|
| Browser→BFF | header `Idempotency-Key: <uuid-v4>` روی POSTهای مالی؛ de-dupe transport-level (retry شبکه). |
| BFF→Frappe | BFF کلید را به canonical map می‌کند؛ Service Layer کلیدهای ledger (`TO:/PG:/WR:/REV:`) را خودش می‌سازد. |

کلاینت **هرگز** کلید canonical را نمی‌سازد/نمی‌بیند. replay همه‌ی legها اتمیک چک می‌شود؛ پاسخ = state واقعی + `idempotent_replay=true`؛ BFF اگر state REVERSED/FAILED بود «settle تازه» نشان نمی‌دهد.

## 4) Rate Limiting (Redis، قابل‌تنظیم در System Config)

OTP request (۵/۱۰د per mobile+IP، cooldown)؛ auth verify (۵ تلاش سپس قفل ۱۵د)؛ عملیات مالی (per customer)؛ global per-IP؛ PSP callback (idempotent + لاگ). عبور از حد → `429` + `Retry-After`.

## 5) Response Envelope + Error Map

```jsonc
// success
{ "ok": true, "data": {…}, "request_id": "req_…", "meta": { "idempotent_replay": false } }
// error
{ "ok": false, "error": { "code": "INSUFFICIENT_FIAT_BALANCE", "message": "موجودی ریالی شما کافی نیست.", "field": null }, "request_id": "req_…" }
```
کدهای canonical: Foundation §G. قرارداد Service Layer↔BFF: Frappe در خطا `{ "error_code": "...", "context": {…} }` برمی‌گرداند (BFF traceback parse نمی‌کند). traceback خام فقط در لاگ سرور.

## 6) فهرست Endpointها (BFF ↔ Frappe whitelisted)

| گروه | BFF | Frappe `sandoghche.api.v1.*` | min_tier | idem |
|---|---|---|---|---|
| Auth | `POST /api/auth/otp/request`,`/otp/verify`,`/logout` | `auth.request_otp/verify_otp` | — | rate-limit |
| Profile | `GET/PATCH /api/profile/me` | `profile.get_me/update_me` | T0 | — |
| KYC | `POST /api/kyc/submit`, `GET /api/kyc/status` | `kyc.submit_kyc/get_status` | T0 | `KYC:{c}:{nid}` |
| Bank | `POST /api/bank-accounts`,`/{n}/verify`,`GET …` | `bank.add/verify/list` | T1 | `BANK:*` |
| Wallet | `GET /api/wallet/balance` | `wallet.get_balances` | T0 | — |
| Deposit | `POST /deposit/init`,`GET /callback`,`POST /verify` | `deposit.init/verify` | T1 | `PG:{gw}:{auth}` |
| Withdraw | `POST /api/wallet/withdraw`,`GET /{n}` | `withdrawal.request/get` | **T2** | `WR:{n}:*` |
| Price | `GET /api/price/current` (نمایشی، نه settlement) | `price.get_current_price` | T0 | — |
| Buy | `POST /trade/buy/preview`,`/confirm` | `trade.buy_preview/buy_confirm` | T1 | `TO:{o}:*` |
| Sell | `POST /trade/sell/preview`,`/confirm` | `trade.sell_preview/sell_confirm` | T1 | `TO:{o}:*` |
| History | `GET /api/orders`,`/orders/{n}`,`/api/transactions` | `trade.list_orders/get_order`, `ledger.list_transactions` | T0/T1 | — |
| Support | `POST/GET /api/support/tickets` | `support.create/list` | T0 | browser key |
| Admin | reverse/approve/dispatch | `admin.*` (session واقعی، نه actor؛ هر کدام Audit Log) | — | `REV:*`/`WR:*` |

## 7) الگوی preview → confirm

- **preview** (`lock_price`): ساخت `Trade Order(DRAFT→PRICE_LOCKED)` + `Price Snapshot`؛ محاسبه با FLOOR؛ **هیچ ledger**؛ بازگشت `expires_at`. تکرارپذیر (هر بار snapshot جدید).
- **confirm** (`confirm`+`settle`): چک expiry + `available` زیر mutex (I-8/I-16)؛ پست اتمیک ۳ leg؛ بازگشت legها.

نمونه‌ی Buy Confirm موفق:
```jsonc
{ "ok": true, "data": { "trade_order": "TO-2026-000311", "status": "SETTLED", "qty_base": 1292207,
  "amount_rial": 50000000, "legs": [
    {"kind":"FIAT","entry_type":"TRADE_BUY_DEBIT","signed_amount":-49750000,"idempotency_key":"TO:TO-2026-000311:FIAT"},
    {"kind":"FIAT","entry_type":"FEE","signed_amount":-250000,"idempotency_key":"TO:TO-2026-000311:FEE"},
    {"kind":"ASSET","entry_type":"TRADE_BUY_CREDIT","signed_amount":1292207,"idempotency_key":"TO:TO-2026-000311:ASSET"} ] } }
```
انقضا: `{"ok":false,"error":{"code":"PRICE_SNAPSHOT_EXPIRED",…}}`.

## 8) مرز داده — هرگز به کلاینت نمی‌رود

`FRAPPE_BASE_URL`/service token/Redis URL/HMAC secret؛ `frappe_token`/session id خام؛ `idempotency_key` canonical/`reversal_of`/فیلدهای داخلی ledger/traceback؛ سند خام Frappe (metadata)؛ داده‌ی کاربران دیگر (scope در Service Layer)؛ مبالغ محاسباتی غیرنهایی (truth = Price Snapshot + Service Layer). کلاینت فقط **view مدل‌شده** می‌بیند؛ هر مقدار ارسالی = intent.
