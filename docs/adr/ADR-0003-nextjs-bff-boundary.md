# ADR-0003 — Next.js BFF Boundary

- **وضعیت:** Accepted (v1.1)
- **تاریخ:** P0
- **مرجع:** [006-api-boundary-bff.md](../architecture/006-api-boundary-bff.md)

## Context
فرانت = Next.js App Router + TS + Tailwind + RTL فارسی، موبایل‌فرست. اگر مرورگر مستقیم به Frappe بزند، `FRAPPE_BASE_URL` و session leak می‌شود، خطاهای خام انگلیسی به کاربر می‌رسد، و idempotency/rate-limit پراکنده می‌شود.

## Decision
الگوی **`Browser → Next.js BFF → Frappe`**. BFF یک proxy احرازشده و شکل‌دهنده است (نه لایه‌ی منطق مالی). دو مرز اعتماد مجزا:
1. **Browser↔BFF:** session opaque (Redis server-side؛ cookie httpOnly+Secure+SameSite، فقط pointer) + CSRF double-submit.
2. **BFF↔Frappe:** service token + `X-Sandoghche-Actor` + **HMAC(actor) + IP allowlist** (RRF actor-trust) + token rotation (dual-secret). Frappe در شبکه‌ی خصوصی.

idempotency دولایه: مرورگر `Idempotency-Key` (transport)؛ سرویس کلید canonical (ledger). خطاهای Frappe → envelope فارسی. `FRAPPE_BASE_URL`/secret هرگز در bundle.

## Consequences
- (+) secret isolation، attack surface کوچک، error translation، data minimization، choke point واحد.
- (+) Frappe می‌تواند جدا و امن deploy شود (تنها سرویس عمومی = Next.js).
- (−) یک hop اضافی؛ مدیریت session store (Redis) در BFF.
- (−) چون همه با service token می‌آیند، scope کاربر باید در Service Layer باشد نه Frappe User Permission (RRF-19).

## Alternatives rejected
- Browser→Frappe مستقیم: leak + دور زدن ترجمه/rate-limit.
- session-per-user به Frappe: مدیریت N session پیچیده و نشت‌پذیر.
