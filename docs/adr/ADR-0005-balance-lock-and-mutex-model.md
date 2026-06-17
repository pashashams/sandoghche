# ADR-0005 — Balance Lock & Mutex Model (concurrency)

- **وضعیت:** Accepted (v1.1)
- **تاریخ:** P0
- **مرجع:** [004-frappe-architecture.md](../architecture/004-frappe-architecture.md) §3، Foundation §K (I-8/I-16)، RRF-02/RRF-10

## Context
بازبینی مالی دو سوراخ همزمانی پیدا کرد: (الف) دو سفارش CONFIRMED می‌توانند هر دو از یک موجودی settle شوند (RRF-02)؛ (ب) idempotency فقط double-post را می‌گیرد، نه over-spend در دو عملیات متفاوت همزمان. بازبینی Frappe نشان داد `SELECT SUM(...) FOR UPDATE` بی‌معنا/خطرناک است (aggregate قابل‌قفل نیست؛ gap-lock با append-only → deadlock) — RRF-10.

## Decision
- یک DocType **`Balance Lock`** (یک ردیف per customer) به‌عنوان **advisory mutex**. هر عملیات مالی برای آن customer ابتدا ردیف را با `for_update=True` قفل می‌کند، سپس `SUM(ledger)` را **بدون FOR UPDATE** می‌خواند.
- قاعده‌ی canonical: **«قفل کنترلی ≠ منبع موجودی».** `SUM(ledger)` هرگز `FOR UPDATE` نمی‌شود.
- چک قطعی I-8 **فقط زیر mutex در `settle`/`dispatch`**؛ چک در `confirm` صرفاً advisory.
- مفهوم reservation (I-16): `available = derived_balance − SUM(CONFIRMED-فعال) − SUM(WITHDRAWAL_HOLDها)`. daily limit هم روی SETTLED + CONFIRMED-فعال زیر همان mutex (RRF-25).
- granularity MVP = **per-customer** (تک‌قفل، deadlock-safe چون یک trade هم RIAL و هم asset را لمس می‌کند). per-(customer,asset) به‌عنوان growth.

## Consequences
- (+) چک موجودی serializable؛ over-spend و double-spend غیرممکن.
- (+) سازگار با append-only (هیچ قفل روی range ledger).
- (−) عملیات مالی یک customer سریالایز می‌شوند (throughput per-customer محدود — برای MVP قابل‌قبول؛ OQ-8).
- نیازمند تست concurrency واقعی روی MariaDB (نه SQLite).

## Alternatives rejected
- `SUM(...) FOR UPDATE`: بی‌معنا/deadlock (RRF-10).
- قفل روی Customer Profile: کار می‌کند ولی per-asset granularity را محدود می‌کند؛ `Balance Lock` صریح‌تر و مستندتر است.
- اتکای صرف به idempotency: over-spend در عملیات متفاوت را نمی‌گیرد.
