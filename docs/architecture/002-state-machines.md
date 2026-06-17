# 002 — State Machines

> ارث‌بری از [Foundation Contract v1.1](000-foundation-contract-v1.1.md). هر transition: فقط طبق جدول مجاز (I-6)؛ دقیقاً یک `Audit Log` (I-15)؛ فقط از طریق `state_machine.transition(doc, event, actor)`. هیچ منطق مالی در controller.

## F-1 — Trade Order

```
DRAFT ──lock_price──▶ PRICE_LOCKED ──confirm──▶ CONFIRMED ──settle──▶ SETTLED ──reverse──▶ REVERSED
  │                        │                                  │
  └──cancel──▶ CANCELLED   ├──expire──▶ FAILED                └──settle_fail──▶ FAILED
                           └──cancel──▶ CANCELLED
```

| از | به | event | پیش‌شرط | side-effect | ledger؟ |
|---|---|---|---|---|---|
| DRAFT | PRICE_LOCKED | `lock_price` | tradable + در `[min,max]` + tick تازه + halt غیرفعال | ساخت `Price Snapshot` (I-10) + timer | خیر |
| DRAFT/PRICE_LOCKED | CANCELLED | `cancel` | — | — | خیر |
| PRICE_LOCKED | FAILED | `expire` | `now > expires_at` | آزاد رزرو | خیر |
| PRICE_LOCKED | CONFIRMED | `confirm` | snapshot معتبر + (advisory) موجودی | رزرو منطقی (در reservation شمرده می‌شود) | خیر |
| CONFIRMED | SETTLED | `settle` | **زیر mutex:** snapshot معتبر + `available ≥ needed` (I-16) + سقف | پست اتمیک ۳ leg (I-13) | **بله** |
| CONFIRMED | FAILED | `settle_fail` | خطای پست | rollback کامل | خیر |
| SETTLED | REVERSED | `reverse` | مجوز ادمین + reason + **چک موجودی زیر mutex** (RRF-03) | reversal همه‌ی legها (I-9) | بله (reversal) |

**نکات:** «pending» عمومی = DRAFT/PRICE_LOCKED/CONFIRMED (هیچ ledger پست‌نشده، موجودی دست‌نخورده). فقط `SETTLED` موجودی واقعی را تغییر می‌دهد. legهای settle و کلیدها: `001-financial-ledger-model.md` §2/§3.

## F-2 — Payment Gateway Transaction

```
INITIATED ──▶ PENDING ──callback_ok──▶ SUCCEEDED ──refund──▶ REFUNDED
                 │                                    
                 ├──callback_fail──▶ FAILED           
                 └──timeout──▶ EXPIRED
```

| از | به | event | side-effect | کلید |
|---|---|---|---|---|
| INITIATED | PENDING | (initiate) | گرفتن `authority` از PSP | — |
| PENDING | SUCCEEDED | `callback_ok` | verify سرور-به-سرور؛ DEPOSIT با مبلغ **verified** (RRF-06)؛ mismatch → Risk Flag | `PG:{gateway}:{authority}` |
| PENDING | FAILED | `callback_fail` | — | — |
| PENDING | EXPIRED | `timeout` | job انقضا | — |
| SUCCEEDED | REFUNDED | `refund` | reversal DEPOSIT **با چک موجودی** (RRF-03) | `REV:{deposit_entry}` |

callback تکراری → no-op موفق (I-7). verify-then-callback هرگز double-deposit نمی‌سازد.

## F-3 — Withdrawal Request (با WITHDRAWAL_HOLD، RRF-01)

```
REQUESTED ──approve──▶ APPROVED ──dispatch──▶ PROCESSING ──bank_ok──▶ PAID
   │                      │                       │
   │(post HOLD)           └──reject──▶ REJECTED    └──bank_fail──▶ FAILED ──▶ (reversal HOLD/WITHDRAWAL)
   └──reject──▶ REJECTED       (release HOLD)
```

| از | به | event | پیش‌شرط | side-effect | کلید |
|---|---|---|---|---|---|
| — | REQUESTED | `request` | شبا VERIFIED + `available ≥ amount` (زیر mutex) | پست `WITHDRAWAL_HOLD` (−amount) | `WR:{name}:HOLD` |
| REQUESTED | APPROVED | `approve` | maker/checker؛ KYC؛ بدون Risk Flag مسدود؛ `approved_by` از session (RRF-08) | — | — |
| REQUESTED/APPROVED | REJECTED | `reject` | — | reversal HOLD (آزاد) | `REV:{hold}` |
| APPROVED | PROCESSING | `dispatch` | `dispatched_by != approved_by` (از session) | reversal HOLD + پست `WITHDRAWAL` (−amount) | `WR:{name}:FIAT` |
| PROCESSING | PAID | `bank_ok` | تأیید بانک | بدون ledger جدید | — |
| PROCESSING | FAILED | `bank_fail` | رد بانک | reversal `WITHDRAWAL` (موجودی برمی‌گردد، I-9) | `REV:{withdrawal}` |

> **چرا HOLD؟** بدون HOLD، بین REQUESTED و dispatch موجودی در derived_balance آزاد می‌ماند و کاربر می‌تواند آن را دوباره خرج کند (double-spend). HOLD یک کسر واقعی و SUM‌پذیر است که double-spend را غیرممکن می‌کند (RRF-01، I-16).

## Risk Flag (RRF-23)

```
OPEN ──assign──▶ UNDER_REVIEW ──clear──▶ CLEARED
                       └──confirm_fraud──▶ CONFIRMED_FRAUD
```
`severity` ∈ {LOW, MEDIUM, HIGH, CRITICAL}؛ HIGH/CRITICAL فعال = مسدودکننده‌ی transitionهای مالی (precondition در `confirm`/`approve`/`dispatch`). اقدامات مالی فقط با reversal (I-9). جزئیات rules: `005-security-risk-compliance.md`.

## نگاشت Journey ↔ State (مرجع تست تجربه)

| Journey | machine | entry types | invariants |
|---|---|---|---|
| شارژ | F-2 | DEPOSIT | I-7, I-13 |
| خرید | F-1 | TRADE_BUY_DEBIT, TRADE_BUY_CREDIT, FEE | I-4, I-10, I-12, I-13, I-14, I-16 |
| فروش | F-1 | TRADE_SELL_DEBIT, TRADE_SELL_CREDIT, FEE | I-4, I-8, I-12, I-14, I-16 |
| برداشت | F-3 | WITHDRAWAL_HOLD, WITHDRAWAL, REVERSAL | I-8, I-9, I-15, I-16 |
