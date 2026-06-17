# 007 — C4 Architecture (Context + Container)

> ارث‌بری از [Foundation Contract v1.1](000-foundation-contract-v1.1.md). این سند معماری را در سطوح **C4** (Context و Container) توصیف می‌کند. مرزهای اعتماد و جریان داده‌ی عملیات اصلی با Mermaid نمایش داده شده‌اند. اصل ۹ (عدم leak `FRAPPE_BASE_URL`) و سه‌لایه‌ی backend (`004-frappe-architecture.md`) و مرز BFF (`006-api-boundary-bff.md`) در همه‌ی نمودارها رعایت شده‌اند.

---

## 1) System Context (C4 Level 1)

```mermaid
graph TB
    customer["مشتری حقیقی<br/>(موبایل‌فرست، فارسی/RTL)"]
    adminUser["اپراتور/ادمین<br/>(Compliance / Finance / Treasury / Pricing / Support)"]

    sandoghche["سامانه‌ی صندوقچه<br/>(پلتفرم خرید/فروش/نگهداری طلا — MVP: GOLD18)"]

    psp["Payment Provider (PSP)<br/>آداپتور مرجع: Zarinpal"]
    shahkar["KYC Provider<br/>Shahkar (مالکیت موبایل)"]
    bankverify["Bank Verification Provider<br/>سبک Finnotech (کارت/شبا)"]
    pricefeed["Price Feed<br/>MVP: ورود دستی mid / آینده: REF_GOLD_FEED"]
    bank["شبکه‌ی بانکی<br/>(تسویه برداشت)"]

    customer -->|خرید/فروش/شارژ/برداشت| sandoghche
    adminUser -->|عملیات اداری، تأیید، reconciliation| sandoghche
    sandoghche -->|request/verify/refund پرداخت| psp
    sandoghche -->|تطبیق موبایل↔ملی| shahkar
    sandoghche -->|احراز مالکیت شبا/کارت| bankverify
    sandoghche -->|دریافت/ورود قیمت mid| pricefeed
    sandoghche -->|دستور پرداخت برداشت| bank
```

**خلاصه:** کاربر و ادمین تنها از طریق سامانه‌ی صندوقچه با سیستم‌های بیرونی تعامل دارند. همه‌ی providerها **pluggable** و پشت interface‌اند (اصل ۸)؛ هیچ اتصال hard-code.

---

## 2) Container Diagram (C4 Level 2)

```mermaid
graph TB
    subgraph edge["Edge — عمومی (internet-facing)"]
        nginx["Nginx / Reverse Proxy<br/>TLS termination, security headers, /healthz"]
    end

    subgraph public_app["App — تنها سرویس عمومیِ منطق"]
        bff["Next.js BFF<br/>(App Router route handlers, server-only)<br/>session, CSRF, rate-limit, error-map, idempotency"]
        webapp["Customer Web App<br/>(React/Next client, RTL، app-frame 480px)"]
    end

    subgraph private["Private network — هرگز مستقیم به اینترنت expose نمی‌شود"]
        frappe["Frappe Backend<br/>L3 Whitelisted API → L2 Service Layer → L1 DocTypes"]
        desk["Admin — Frappe Desk<br/>(Workspaces: Operations/Finance/Compliance/Pricing/Support)"]
        worker["Frappe Workers<br/>(queues: short / default / long)"]
        sched["Scheduler<br/>(expire locks, retry verify, reconciliation)"]
        mariadb[("MariaDB 10.6 (InnoDB)<br/>ledgerهای immutable + DB triggers + UNIQUE idempotency_key")]
        redisq[("Redis Queue<br/>appendonly=yes (jobهای مالی)")]
        redisc[("Redis Cache<br/>no-persist + LRU (بازساختنی)")]
    end

    subgraph providers["Provider Adapters (pluggable)"]
        pspad["Payment Provider Adapter (Zarinpal)"]
        kycad["KYC / Bank Verification Adapters (Shahkar / Finnotech)"]
        pricead["Price Feed Adapter (MANUAL / REF_GOLD_FEED)"]
    end

    browser["Browser"] --> nginx
    nginx -->|HTTPS، same-origin| webapp
    webapp -->|/api/* (cookie + CSRF)| bff
    bff -->|service token + X-Sandoghche-Actor + HMAC + IP allowlist| frappe
    nginx -->|PSP callback (whitelisted، IP allowlist، idempotent)| bff
    adminBrowser["Admin Browser"] --> nginx
    nginx -->|session واقعی Frappe| desk
    desk --> frappe

    frappe --> mariadb
    frappe --> redisq
    frappe --> redisc
    worker --> redisq
    worker --> mariadb
    sched --> redisq
    frappe --> pspad
    frappe --> kycad
    frappe --> pricead
    pspad -.-> extpsp["PSP بیرونی"]
    kycad -.-> extkyc["Shahkar / Finnotech"]
    pricead -.-> extfeed["فید قیمت / ورود دستی"]
```

### شرح containerها

| Container | مسئولیت | فناوری | مرز |
|---|---|---|---|
| **Browser / Customer Web App** | UI موبایل‌فرست RTL؛ هیچ منطق مالی؛ تبدیل واحد فقط presentation | Next.js client | عمومی |
| **Next.js BFF** | proxy احرازشده/شکل‌دهنده؛ session، CSRF، rate-limit، ترجمه‌ی خطا، idempotency-key؛ تنها نقطه‌ای که `FRAPPE_BASE_URL` را می‌داند | Next.js route handlers (server-only) | عمومی (App) |
| **Frappe Backend** | L3 API thin → L2 Service Layer (همه‌ی منطق مالی) → L1 DocTypes؛ posting، settlement، state machine | Frappe v15 / gunicorn | خصوصی |
| **Admin Frappe Desk** | پنل عملیاتی؛ Workspaces؛ reverse/approve/dispatch با session واقعی + Audit | Frappe Desk | خصوصی |
| **MariaDB** | ledgerهای immutable (source of truth)؛ DB triggers؛ UNIQUE `idempotency_key`؛ index `(customer,asset_code)` | MariaDB 10.6 InnoDB | خصوصی |
| **Redis Queue** | صف jobهای مالی (appendonly) | Redis 7 | خصوصی |
| **Redis Cache** | cache تجمیعی + session BFF؛ بازساختنی | Redis 7 | خصوصی |
| **Frappe Workers** | اجرای async (settlement async، verify، reconciliation)؛ `worker-short` برای کار مالی حساس | bench worker | خصوصی |
| **Scheduler** | jobهای زمان‌بندی‌شده (expire locks، retry verify، recon روزانه، invariant monitor) | bench schedule | خصوصی |
| **Payment Provider Adapter** | request/verify/refund؛ verify سرور-به-سرور (RRF-06) | آداپتور Zarinpal | خصوصی → بیرونی |
| **KYC / Bank Verification Adapters** | Shahkar (موبایل)، Finnotech-style (کارت/شبا) | آداپتورها | خصوصی → بیرونی |
| **Nginx / Reverse Proxy** | TLS، security headers، routing؛ تنها سطح عمومی | Nginx | Edge |

---

## 3) Trust Boundaries

```mermaid
graph LR
    subgraph TBpub["TB-1: Public Internet"]
        b["Browser / Admin Browser"]
    end
    subgraph TBedge["TB-2: Edge (TLS)"]
        n["Nginx"]
    end
    subgraph TBapp["TB-3: App (احراز BFF)"]
        bff2["Next.js BFF"]
    end
    subgraph TBint["TB-4: Internal / Private Network"]
        f["Frappe + Workers + Scheduler"]
        db[("MariaDB / Redis")]
    end
    subgraph TBext["TB-5: External Providers"]
        p["PSP / Shahkar / Finnotech / Feed"]
    end

    b -->|httpOnly cookie + CSRF| n --> bff2
    bff2 -->|service token + HMAC(actor) + IP allowlist| f
    f --> db
    f -->|server-to-server، secret از vault| p
```

| مرز | چه چیزی عبور می‌کند | چه چیزی هرگز عبور نمی‌کند |
|---|---|---|
| **TB-1 → TB-2/3** | session opaque cookie (httpOnly/Secure/SameSite)، `X-CSRF-Token`، intent کاربر | `FRAPPE_BASE_URL`، token Frappe، کلید canonical idempotency، داده‌ی کاربران دیگر |
| **TB-3 → TB-4** | service token + `X-Sandoghche-Actor` + **HMAC(actor)** + IP allowlist، `X-Idempotency-Key` | credential کاربر؛ BFF منطق مالی ندارد |
| **TB-4 داخلی** | فراخوانی DB/Redis در شبکه‌ی خصوصی | دسترسی مستقیم از اینترنت (Frappe publish نمی‌شود) |
| **TB-4 → TB-5** | request/verify با secret از vault | secret در کد/لاگ/پاسخ کاربر |

> **اصل کلیدی:** تنها سطح عمومیِ منطق، route handlerهای BFF‌اند. Frappe/MariaDB/Redis/workers هرگز publish نمی‌شوند. استثناء کنترل‌شده: **PSP callback** به مسیر whitelisted با IP allowlist + signature + idempotent (`PG:{gateway}:{authority}`).

---

## 4) Data Flows (عملیات اصلی)

### 4.1) OTP Login (J1)

```mermaid
sequenceDiagram
    participant U as Browser
    participant N as Nginx
    participant B as BFF
    participant F as Frappe Service
    participant S as SMS/OTP Adapter
    U->>N: POST /api/auth/otp/request {mobile}
    N->>B: (rate-limit per mobile+IP)
    B->>F: auth.request_otp
    F->>S: ارسال کد (provider)
    U->>B: POST /api/auth/otp/verify {otp_token, code}
    B->>F: auth.verify_otp (idempotent در پنجره)
    F-->>B: customer + kyc_tier + frappe_token
    B-->>U: Set-Cookie (session opaque) + CSRF؛ token در session store (نه cookie)
```
- موجودی/توکن Frappe در session store (Redis)، نه در cookie. تلاش‌ها در `Audit Log` (`OTP_REQUEST`/`OTP_VERIFY_FAIL`).

### 4.2) Wallet Deposit (J4، F-2)

```mermaid
sequenceDiagram
    participant U as Browser
    participant B as BFF
    participant F as Frappe Service
    participant P as PSP Adapter
    participant L as Fiat Wallet Ledger
    U->>B: POST /deposit/init {amount_rial} + Idempotency-Key
    B->>F: deposit.init_deposit
    F->>P: request_payment → authority
    F-->>U: redirect_url (PG: INITIATED→PENDING)
    U->>P: پرداخت در درگاه
    P-->>B: callback {authority, status}
    B->>F: deposit.verify_deposit
    F->>P: verify_payment(authority)  %% سرور-به-سرور (RRF-06)
    P-->>F: status=OK, verified_amount
    F->>L: post DEPOSIT (+verified_amount) key=PG:{gw}:{authority}
    Note over F,L: مبلغ = verified (نه payload)؛ mismatch → Risk Flag
    F-->>U: SUCCEEDED؛ موجودی derived به‌روز
```
- موجودی فقط پس از **verify سرور-به-سرور** افزایش می‌یابد. callback تکراری → no-op (I-7). callback گم‌شده → `retry_payment_verify` (scheduler).

### 4.3) Buy Gold (J6، F-1)

```mermaid
sequenceDiagram
    participant U as Browser
    participant B as BFF
    participant F as Frappe Service
    participant PS as Price Snapshot
    participant BL as Balance Lock
    participant FL as Fiat Ledger
    participant AL as Asset Ledger
    U->>B: POST /trade/buy/preview {amount_rial}
    B->>F: trade.buy_preview (lock_price)
    F->>PS: freeze snapshot (price_per_gram_rial، expires_at) — I-10
    F-->>U: qty_base (FLOOR)، fee_rial، expires_at  %% هیچ ledger
    U->>B: POST /trade/buy/confirm {trade_order} + Idempotency-Key
    B->>F: trade.buy_confirm (confirm + settle)
    F->>BL: lock(customer) for_update  %% mutex (RRF-10)
    F->>F: چک snapshot معتبر + available≥needed (I-8/I-16) زیر قفل
    F->>FL: TRADE_BUY_DEBIT (-net) + FEE (-fee)  %% atomic (I-13)
    F->>AL: TRADE_BUY_CREDIT (+qty_base)
    F-->>U: SETTLED + legs (idempotent_replay در retry)
```
- سه leg در یک تراکنش (I-13)؛ کلیدها `TO:{order}:FIAT|FEE|ASSET`؛ FEE جدا (I-14)؛ settlement فقط از snapshot (I-10).

### 4.4) Sell Gold (J8، F-1)
متقارن خرید، جهت معکوس: `TRADE_SELL_DEBIT(-qty_base, Asset)` + `TRADE_SELL_CREDIT(+gross_rial, Fiat)` + `FEE(-fee, Fiat)`؛ چک `available` طلا زیر mutex؛ کلیدها `TO:{order}:ASSET|FIAT|FEE`.

### 4.5) Withdrawal (J9، F-3 با HOLD)

```mermaid
sequenceDiagram
    participant U as Browser
    participant B as BFF
    participant F as Frappe Service
    participant A as Admin Desk
    participant FL as Fiat Ledger
    participant BK as Bank
    U->>B: POST /wallet/withdraw {amount, bank_account} + Idempotency-Key
    B->>F: withdrawal.request (زیر mutex)
    F->>FL: post WITHDRAWAL_HOLD (-amount) key=WR:{n}:HOLD  %% RRF-01
    Note over F: REQUESTED؛ hold در derived_balance دیده می‌شود
    A->>F: approve (Finance Approver، از session) — RRF-08
    A->>F: dispatch (Treasury Officer ≠ approver)
    F->>FL: reverse HOLD + post WITHDRAWAL (-amount) key=WR:{n}:FIAT
    F->>BK: دستور پرداخت
    BK-->>F: bank_ok → PAID  |  bank_fail → reversal (موجودی برمی‌گردد، I-9)
```
- HOLD از double-spend جلوگیری می‌کند (RRF-01/I-16). dual-control server-side (RRF-08).

### 4.6) Price Update

```mermaid
sequenceDiagram
    participant PO as Pricing Operator
    participant F as Frappe Service
    participant PT as Price Tick
    participant RC as Redis Cache
    participant U as Browser
    PO->>F: ورود mid (یا آینده: feed adapter)
    F->>F: circuit-breaker (max_price_jump_pct) → در صورت انحراف، second-admin confirm
    F->>PT: insert Price Tick (immutable) + Audit (PRICE_TICK_INGEST)
    F->>RC: محاسبه buy/sell از mid (spread bps) → live_quote (TTL)
    U->>F: GET /api/price/current (polling ~30s)
    F-->>U: buy/sell (نمایشی، نه settlement)
```
- ادمین فقط mid؛ buy/sell مشتق (RRF-17/18). نمایش = `live_quote`؛ settlement = `Price Snapshot` منجمد (I-10). جزئیات: `003-price-engine.md`.

---

## 5) نگاشت container ↔ invariant/مرجع

| نگرانی | container/مکانیزم | مرجع |
|---|---|---|
| immutability ledger | MariaDB DB triggers + Frappe hooks | `004` §4، ADR-0006، I-1/I-9 |
| atomic settlement | Frappe Service (یک تراکنش) | I-13، `001` |
| idempotency | UNIQUE index (MariaDB) + Service existence-check | I-7، ADR-0006 |
| concurrency | `Balance Lock` mutex | ADR-0005، I-8/I-16 |
| price integrity | Price Snapshot منجمد | ADR-0007، I-10 |
| secret isolation | BFF + private network | `006`، ADR-0003، اصل ۹ |
| pluggable providers | Adapter containers | اصل ۸، `005` |
