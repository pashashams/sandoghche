# ADR-0006 — Immutable Ledgers with DB Triggers

- **وضعیت:** Accepted (v1.1)
- **تاریخ:** P0
- **مرجع:** [004-frappe-architecture.md](../architecture/004-frappe-architecture.md) §4، Foundation §K (I-1/I-9)، RRF-09

## Context
immutability ledger/audit (I-1) ستون اعتماد محصول است. بازبینی Frappe نشان داد اتکا به docstatus + permission **کافی نیست**: `frappe.db.set_value`، `doc.db_set(...)`، و `frappe.db.sql("UPDATE ...")` این لایه‌ها را دور می‌زنند و حتی `on_update` controller را لزوماً صدا نمی‌زنند. System Manager هم می‌تواند permission را تغییر دهد و سپس بنویسد.

## Decision
immutability با **چهار لایه‌ی مستقل**:
1. **L1 docstatus:** `is_submittable=1` + submit بلافاصله پس از insert (ledger/audit/snapshot؛ Price Tick استثناء = append-only via hook، نه submit).
2. **L2 permission:** حذف نقش‌های write/delete/cancel/amend برای همه روی ledger/audit.
3. **L3 controller hook:** `on_update`/`on_trash`/`on_cancel` → `frappe.throw`.
4. **L4 DB trigger (تصمیم کلیدی v1.1):** trigger سطح MariaDB `BEFORE UPDATE`/`BEFORE DELETE` روی `tabFiat Wallet Ledger`, `tabAsset Ledger`, `tabAudit Log`, `tabPrice Tick`, `tabPrice Snapshot`, `tabInventory Movement` که `SIGNAL SQLSTATE` صادر می‌کند. **تنها لایه‌ای که `db_set`/`frappe.db.sql` را می‌گیرد.**

اصلاح فقط با `entry_type=REVERSAL` + `reversal_of` + `signed_amount = −original` (I-9). cancel/amend ممنوع؛ reversal خودش یک رکورد submitted/immutable جدید است. **immutability واقعی Audit Log فقط با L4 تضمین می‌شود** (نه permission).

## Consequences
- (+) دفاع لایه‌ای؛ نفوذ به یک لایه بقیه را دور نمی‌زند؛ تضمین واقعی I-1/I-9.
- (−) DB trigger در migration باید additive و نسخه‌دار باشد (patch)؛ تست باید ثابت کند حتی `frappe.db.sql` رد می‌شود.
- (−) Frappe migrations روی این جداول فقط additive (افزودن ستون nullable/index)، هرگز تغییر/حذف ستون.

## Alternatives rejected
- فقط docstatus + permission: دور زده می‌شود با db_set/sql (RRF-09).
- application-level check تنها: قابل دور زدن از console/patch.
