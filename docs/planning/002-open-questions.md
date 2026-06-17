# Planning 002 — Open Questions

> سؤالات بازی که پیش از فاز مربوطه باید تصمیم‌گیری شوند. تا تصمیم، **فرض پیش‌فرض** (default) به‌کار می‌رود و معماری طوری است که تغییر تصمیم نیازمند بازنویسی هسته نباشد (همه‌ی providerها pluggable).

| # | موضوع | سؤال | فرض پیش‌فرض فعلی | فاز تأثیر | ریسک اگر دیر تصمیم شود |
|---|---|---|---|---|---|
| **OQ-1** | PSP / Payment Provider | کدام درگاه(ها)؟ مدل callback/verify/refund و sandbox؟ multi-PSP routing لازم است؟ | Zarinpal به‌عنوان آداپتور مرجع `REF_PSP`؛ تک‌PSP در MVP | P5 | کم — معماری plug-in؛ افزودن PSP = آداپتور جدید + config |
| **OQ-2** | مجوز حقوقی / Legal License | فعالیت مالی/طلا نیازمند چه مجوزی است؟ محدودیت‌های قانونی نگهداری/معامله/برداشت؟ | معماری مستقل از مجوز؛ providerها قابل‌تعویض؛ صفحات حقوقی نسخه‌دار | P0/P5/P9 | **بالا** — می‌تواند scope/سقف/الزامات KYC را تغییر دهد |
| **OQ-3** | عمق KYC | TIER_3 (liveness/مدارک) در MVP لازم است یا later؟ آستانه‌ی ارتقای هر tier؟ provider واقعی Shahkar؟ | ۳ tier (T0/1/2)؛ T3 = later؛ Shahkar آداپتور `REF_SHAHKAR` (stub در MVP) | P4 | متوسط — سقف‌ها و الزامات تنظیمی |
| **OQ-4** | مدل کارمزد (Fee) | single-sided (MVP) کافی است یا double-entry حسابداری از ابتدا؟ `fee_basis` پیش‌فرض (FEE_IN/FEE_ON_TOP)؟ نرخ‌ها؟ | single-sided (RRF-04)؛ FEE_IN؛ نرخ نمونه ۰٫۵٪ | P6/P7 | متوسط — تغییر به double-entry نیازمند حساب درآمد + invariant جدید |
| **OQ-5** | سقف‌ها (Daily Limits) | مقادیر دقیق سقف شارژ/برداشت/معامله/موجودی هر tier؟ پنجره (روز تقویمی vs ۲۴ ساعت)؟ | اعداد نمونه در `System Config` (پارامتری، بدون deploy) | P5/P7 | کم — پارامتری است |
| **OQ-6** | مدل Custody | نگهدارنده‌ی واقعی طلا (refinery/partner)؟ نسبت موجودی دیجیتال به پشتوانه‌ی فیزیکی؟ زمان فعال‌سازی `Custody Vault` واقعی و `Inventory Movement`؟ | MVP = یک رکورد placeholder؛ مدل کامل later (P10) | P10 | کم برای MVP؛ بالا برای Proof-of-Reserve آینده |
| **OQ-7** | سیاست تحویل فیزیکی | حداقل مقدار، هزینه، لجستیک، عیارسنجی، احراز تحویل‌گیرنده؟ | عمداً out-of-scope (reserved `Physical Delivery Request`) | P10 | کم — معماری custody آماده است |
| **OQ-8** | `Balance Lock` granularity | per-customer (MVP، deadlock-safe) کافی است یا per-(customer,asset) از ابتدا؟ | per-customer در MVP؛ per-asset به‌عنوان growth | P2 | کم — throughput؛ قابل ارتقا بعداً |
| **OQ-9** | دامنه و برندینگ | `sandoghche.ir` vs `.app`؟ الزامات حقوقی صفحات؟ | نامشخص؛ صفحات حقوقی نسخه‌دار آماده | P3/P9 | کم |
| **OQ-10** | 2FA آینده | فراتر از OTP دوم (TOTP/biometric)؟ | MVP = OTP دوم روی موبایل verified | P8/later | کم |
| **OQ-11** | فید قیمت آینده | provider زنده‌ی واقعی (`REF_GOLD_FEED`)؟ نرخ refresh و SSE؟ `lock_ttl` در نوسان شدید؟ | MVP = ورود دستی mid + polling ۳۰s؛ SSE later | P6/later | کم — interface `PriceProvider` آماده |

> **اصل:** هیچ‌یک از این سؤالات نباید مانع شروع P1/P2 شود، چون هسته‌ی ledger/settlement مستقل از این تصمیمات است. سؤالات با تأثیر بالا (OQ-2 مجوز) باید پیش از P5 (حرکت پول واقعی) و قطعاً پیش از P9 (عرضه) روشن شوند.
