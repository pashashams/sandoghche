# ADR-0002 — Frappe v15 Backend + MariaDB

- **وضعیت:** Accepted (v1.1)
- **تاریخ:** P0
- **مرجع:** [004-frappe-architecture.md](../architecture/004-frappe-architecture.md)

## Context
نیاز به یک backend با DocType/permission/workspace آماده برای پنل ادمین، چرخه‌ی سریع، و یک پنل عملیاتی قوی. تیم کوچک، MVP محدود به طلا.

## Decision
Backend روی **Frappe v15** با **MariaDB 10.6 (InnoDB)** + Redis (cache/queue) + workers + scheduler. منطق مالی در یک **Service Layer** جدا (خارج از `doctype/`)؛ DocType controllerها فقط integrity guard. پنل ادمین = Frappe Desk.

## Decision: MariaDB نه PostgreSQL
Frappe v15 رسماً روی MariaDB ساخته و تست می‌شود؛ migration/patch/query-builder ابتدا آن‌جا اعتبارسنجی می‌شوند. Postgres در Frappe تجربی/درجه‌دو است. برای یک سیستم مالی، **سازگاری اثبات‌شده** بر هر برتری نظری مقدم است. InnoDB برای ACID + row-lock (الزام I-13 و mutex) ضروری است.

## Consequences
- (+) پنل ادمین، permission، naming، scheduler آماده؛ سرعت MVP.
- (+) InnoDB + UNIQUE index پایه‌ی سخت‌افزاری idempotency (I-7) و immutability (با DB trigger، ADR-0006).
- (−) باید مراقب باشیم منطق مالی به controller نشت نکند (lint + ADR مدل سه‌لایه).
- (−) برخی محدودیت‌های Frappe (مثلاً naming series tabSeries contention) با uuid autoname دور زده می‌شوند (RRF-13).
- مسیر رشد: read replica برای خواندن (نوشتن همیشه primary).

## Alternatives rejected
- Django/Rails دست‌ساز: پنل ادمین و permission را باید از صفر ساخت.
- Frappe روی PostgreSQL: ریسک ناسازگاری کشف‌نشده در سیستم مالی.
