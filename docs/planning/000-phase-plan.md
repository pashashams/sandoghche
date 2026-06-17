# Planning 000 — Phase Plan

> ارث‌بری از [Foundation Contract v1.1](../architecture/000-foundation-contract-v1.1.md). مرز MVP = پایان **P9** (`MVP_SHIPPABLE`).

## اصلاحات ترتیب (با دلیل فنی)
- **R-1:** ادغام P1+P2 به یک مسیر پیوسته با **دو sub-gate** (Core DocTypes و Ledger/Service جدایی‌ناپذیرند؛ schema قبل از منطق قفل شود تا migration دردناک پیش نیاید).
- **R-2:** primitiveِ `Price Snapshot` (freeze) به **P2** منتقل می‌شود (settlement بدون آن قابل تست نیست، I-10).
- **R-3:** reconciliation read-only از **P2** شروع می‌شود (I-2/I-3 از روز اول پایش شوند تا regression دیر کشف نشود).
- بقیه عیناً درست: امنیت پول قبل از حرکت پول؛ ریال قبل از دارایی (BUY ریال را debit می‌کند)؛ pricing قبل از معامله.

```
P0 Discovery/ADRs/Documentation        [gate: ARCH_SIGNED_OFF]
P1 Frappe skeleton + DocTypes + perms  [gate: SCHEMA_FROZEN]
P2 Ledger + Service + DB triggers + Balance Lock + Snapshot primitive + Recon(read-only) + tests  [gate: LEDGER_PROVEN ← سخت‌ترین]
P3 Web shell + design system + BFF skeleton + mock   (موازی P1/P2)
P4 Auth(OTP)/KYC(Shahkar)/Customer Profile/Bank Account/Device Session  [IDENTITY_READY]
P5 Rial Wallet + PSP(Zarinpal) + Withdrawal(HOLD) + Reconciliation(full)  [FIAT_MONEY_LIVE]
P6 Asset Product(GOLD18) + Price Engine + manual pricing + Asset Account + Fee Rule  [PRICING_LIVE]
P7 Buy/Sell e2e (Trade Order F-1 + settlement)  [TRADE_E2E_GREEN]
P8 Orders/Transactions/Receipts/Support/Risk Flag  [OPS_COMPLETE]
P9 Production hardening/security/observability/backup  [gate: MVP_SHIPPABLE]
── مرز MVP ──
P10 Physical Delivery   P11 Silver   P12 Transfer/GiftCard/AutoInvest/B2B
```

## جزئیات فازها

| فاز | Deliverables | DoD / Gate | تست‌ها | عمداً انجام‌نمی‌شود |
|---|---|---|---|---|
| **P0** | ADRها (ADR-0001..0007)، C4، threat model، UX blueprint، **این مستندات**، ماتریس I-1..I-16↔phase | `ARCH_SIGNED_OFF` | review-gate | هیچ کد/DocType |
| **P1** | همه‌ی DocType JSONهای v1.1 + naming + linkها + permission + fixture GOLD18 + unique index `idempotency_key` + index `(customer,asset_code)` | `SCHEMA_FROZEN`؛ `bench migrate` تمیز؛ lint نام‌ها با Foundation | schema smoke، constraint، permission | منطق settlement، state enforcement |
| **P2** | Service Layer + `ledger_service`/`state_machine`/`idempotency`/`pricing_service.freeze` + **DB triggers** + **`Balance Lock`** + recon internal | `LEDGER_PROVEN` (همه‌ی تست invariant سبز) | I-1..I-16 (hypothesis) + concurrency واقعی روی MariaDB | UI، PSP/auth واقعی، recon بیرونی |
| **P3** | Next.js shell RTL + design system + BFF skeleton (session/CSRF/rate-limit/error-map) + mock | `SHELL_READY`؛ عدم leak `FRAPPE_BASE_URL` در bundle | component/visual، BFF security، format unit | اتصال واقعی Frappe، auth واقعی |
| **P4** | OTP + Customer Profile + KYC(Shahkar stub) + Bank Account + Device Session | `IDENTITY_READY` | OTP rate-limit، adapter swap، KYC immutability، session security | حرکت پول، provider production |
| **P5** | Deposit(F-2، verify S2S RRF-06) + Withdrawal(F-3، HOLD RRF-01، dual-control RRF-08) + recon کامل + Wallet UI | `FIAT_MONEY_LIVE` | callback idempotency، bank_fail→reversal، منفی‌نشدن balance، recon مغایرت تزریقی | معامله‌ی طلا، multi-PSP |
| **P6** | Asset Product GOLD18 + Price Engine(mid→buy/sell RRF-18) + Asset Account + Fee Rule + قیمت زنده UI | `PRICING_LIVE` | spread/quote، snapshot immutability، Fee Rule versioning، تبدیل واحد | settlement طلا، feed production |
| **P7** | Trade Order F-1 + settlement اتمیک ۳-leg + reverse + UI کامل خرید/فروش | `TRADE_E2E_GREEN` (**قلب MVP**) | BUY/SELL مرزی، atomic، conservation(I-12)، snapshot-only(I-10)، concurrency(I-7/I-16)، reversal(RRF-03) | transfer، auto-invest، limit order |
| **P8** | history یکپارچه + receipts + Support + Risk Flag(RRF-23) + admin reverse/refund | `OPS_COMPLETE` | aggregation، بازتولید رسید، risk blocking، admin reverse+audit | AML/ML پیشرفته |
| **P9** | hardening + observability + backup/DR + load + invariant_monitor + recon روزانه | `MVP_SHIPPABLE` (**مرز MVP**) | DR drill+invariant، load/idempotency، security scan، chaos سبک | feature دامنه‌ی جدید، HA پیشرفته |
| P10–P12 | delivery / silver / transfer+giftcard+autoinvest+B2B | per-phase | — | **هرگز بازنویسی هسته** |

## وابستگی فازها
P0→P1→P2 (مسیر بحرانی)؛ P3 موازی (وابسته به P0، نه P2)؛ P4 نیازمند P1+P3؛ P5 نیازمند P2+P4؛ P6 نیازمند P2+P4؛ P7 نیازمند P5+P6؛ P8 نیازمند P7؛ P9 نیازمند P8.

## اصل پایدار فازهای آتی
هر افزوده (P10–P12) باید روی همان دو ledger، همان Service Layer، همان idempotency/audit/state-machine بنا شود. اگر افزوده‌ای نیازمند تغییر هسته بود = **defect طراحی** (با ADR جدید resolve، نه patch هسته). نمونه: نقره فقط یک رکورد `Asset Product=SILVER999` + آداپتور price_source است.
