# Planning 005 — Gate B Validation (`SCHEMA_FROZEN`)

> این سند **گزارش اعتبارسنجی Gate B** است: اجرای واقعی `bench migrate` روی یک bench توسعه‌ی Frappe v15 و تأیید schema/fixture/index/permission. ارث‌بری از [Foundation Contract v1.1](../architecture/000-foundation-contract-v1.1.md)، [Implementation Readiness Gates](003-implementation-readiness-gates.md) و [Gate A sign-off](004-gate-a-arch-signed-off.md).

- **تاریخ:** 2026-06-22
- **دروازه:** Gate B — پایان P1 — `SCHEMA_FROZEN`
- **نتیجه:** ✅ **PASS** (در runtime توسعه)
- **اپ تأییدشده:** `apps/frappe/sandoghche_core` (module `Sandoghche Core`)

---

## ۱) محیط اعتبارسنجی (Docker, ephemeral)

اعتبارسنجی روی یک stack یک‌بارمصرف Docker انجام شد (هیچ فایل Docker/compose در مخزن commit نشد):

| مؤلفه | نسخه |
|---|---|
| bench CLI | 5.31.0 |
| Frappe Framework | `version-15` |
| Python (venv) | 3.12.12 (pyenv؛ نه 3.14 پیش‌فرض image) |
| MariaDB | 11.8.8 (`utf8mb4`, `--skip-character-set-client-handshake`) |
| Redis | `redis:alpine` (cache/queue) |
| Base image | `frappe/bench:latest` |
| Site | `sandoghche.localhost` |

> توجه: این یک bench توسعه‌ی ephemeral است، نه production. هدف صرفاً اثبات «schema تمیز migrate می‌شود» بود (Gate B). راه‌اندازی production جداست و در فازهای بعدی.

## ۲) دستورات اجراشده

```bash
# stack
docker network create sdg-net
docker run -d --name sdg-mariadb --network sdg-net -e MARIADB_ROOT_PASSWORD=*** \
  mariadb:11.8 --character-set-server=utf8mb4 --collation-server=utf8mb4_unicode_ci \
  --skip-character-set-client-handshake
docker run -d --name sdg-redis  --network sdg-net redis:alpine
docker run -d --name sdg-bench  --network sdg-net frappe/bench:latest sleep infinity

# bench + app
bench init --frappe-branch version-15 --python <py3.12> --skip-assets \
  --skip-redis-config-generation frappe-bench
bench set-config -g db_host sdg-mariadb
bench set-config -g redis_cache  redis://sdg-redis:6379
bench set-config -g redis_queue  redis://sdg-redis:6379
# install local app (git-init + pip -e + apps.txt), then:
bench new-site sandoghche.localhost --mariadb-root-password *** --admin-password *** \
  --mariadb-user-host-login-scope='%'
bench --site sandoghche.localhost install-app sandoghche_core
bench --site sandoghche.localhost migrate
```

`install-app` و `migrate` **بدون خطا** اجرا شدند.

## ۳) نتایج اعتبارسنجی

| بررسی | معیار | نتیجه |
|---|---|---|
| DocType tables | ۲۱ جدول + `Settlement Batch Entry` (child)؛ `System Config` به‌درستی Single (بدون جدول، در `tabSingles`) | ✅ |
| GOLD18 fixture | همه‌ی مقادیر §B دقیق (`base_unit_scale=1000000`, `display_unit_scale=1000`, `purity=750`, `min=100000`, `max=500000000`, `price_source=REF_GOLD_FEED`) | ✅ مطابقت کامل |
| Roles fixture | ۸ نقش canonical (Compliance Officer, KYC Reviewer, Treasury Officer, Finance Approver, Pricing Operator, Support Agent, Operations Viewer, Service Account) | ✅ همه موجود |
| UNIQUE `idempotency_key` | روی `tabFiat Wallet Ledger` و `tabAsset Ledger` | ✅ هر دو |
| Composite index | `customer_asset_code_index` = `(customer, asset_code)` روی هر دو ledger | ✅ هر دو |
| Money columns | `signed_amount` = `bigint` (بدون float) | ✅ هر دو |
| Immutable permissions | `Fiat Wallet Ledger`, `Asset Ledger`, `Audit Log`, `Price Snapshot`, `Price Tick`: هیچ write/delete/cancel/amend؛ فقط Service Account create | ✅ هر ۵ |
| Derived fields | `kyc_tier`, `risk_level` = `is_virtual` | ✅ هر دو |
| services/ (L2) و api/ (L3) | فقط placeholder؛ هیچ منطق مالی/endpoint | ✅ خالی |
| فایل frontend/Docker/deploy | هیچ‌کدام در مخزن | ✅ NONE |

## ۴) یافته‌ی برطرف‌شده — composite index روی fresh install

**مشکل:** index مرکب `(customer, asset_code)` در اولین اجرا ساخته نشد. علت دقیق: Frappe در `install-app` روی یک سایت تازه، **همه‌ی patchهای `patches.txt` را بدون اجرا به‌عنوان «انجام‌شده» در `tabPatch Log` ثبت می‌کند** (patchها برای upgrade سایت‌های موجودند). بنابراین `add_ledger_indexes.execute` هرگز اجرا نشد.

**اصلاح (schema-index فقط؛ بدون منطق مالی، بدون DB trigger):**
- `sandoghche_core/setup.py` → `ensure_ledger_indexes()` (idempotent، با guard `has_index`).
- `hooks.py`: `after_install` و `after_migrate` → همان تابع (تضمین ساخت روی fresh install و idempotent بودن).
- patch موجود به همان تابع delegate شد (single source of truth، برای مسیر upgrade سایت‌های موجود).

پس از `bench migrate` مجدد، هر دو ledger دارای `customer_asset_code_index` شدند و کل اعتبارسنجی **PASS** شد.

> یافته‌ی دوم (System Config «missing table») یک **false-positive ابزار تست** بود: Single DocTypeها عمداً جدول `tab` ندارند؛ داده در `tabSingles`. هیچ نقص schema نبود؛ verifier اصلاح شد.

## ۵) نگاشت به چک‌لیست Gate B (planning/003)

- ✅ همه‌ی DocType JSONهای v1.1 طبق Catalog migrate شدند.
- ✅ naming series مطابق Catalog؛ ledgerها و Price Tick با uuid (`hash`/Random).
- ✅ UNIQUE روی `idempotency_key` در هر دو ledger (insert تکراری → IntegrityError در سطح DB).
- ✅ index مرکب `(customer, asset_code)` روی هر دو ledger.
- ✅ فیلدهای derived (`kyc_tier`, `risk_level`) به‌صورت Virtual.
- ✅ permission model: ledger/audit از UI فقط read؛ نقش‌های canonical.
- ✅ fixture `Asset Product=GOLD18` با مقادیر دقیق load شد.
- ✅ `bench migrate` تمیز.
- ✅ هیچ منطق مالی در controller (و services/api خالی).

## ۶) محدوده و caveats

- اعتبارسنجی روی **MariaDB/bench توسعه‌ی Docker** انجام شد (نه production؛ نه SQLite).
- **DB triggers (RRF-09)**، `Balance Lock` mutex، state enforcement و کل Service Layer **عمداً ساخته نشده‌اند** — اینها P2 (`LEDGER_PROVEN`) هستند، نه P1.
- assets (yarn build) با `--skip-assets` رد شد؛ برای اعتبارسنجی schema لازم نیست.
- تست concurrency واقعی و تست‌های invariant I-1..I-16 بخشی از **Gate C/P2** هستند، نه این gate.

## ۷) حکم

✅ **Gate B / `SCHEMA_FROZEN` در runtime توسعه احراز شد.** schema به‌صورت تمیز migrate می‌شود، همه‌ی index/fixture/permissionهای الزامی موجودند، و هیچ منطق مالی/frontend/deploy وجود ندارد. آماده برای آغاز **P2 (Service Layer + ledger + DB triggers + Balance Lock)**.
