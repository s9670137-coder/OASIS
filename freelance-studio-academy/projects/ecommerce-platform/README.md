# E-commerce Platform — مواصفات المشروع الرئيسي

> **هذا الملف مواصفات (spec)، لا كود.** أنت تبني المشروع عبر الأيام 7–23، وأنا أراجع.
> كل البيانات تجريبية ومختلَقة. لا تُنسخ بيانات أو أكواد عملاء حقيقيين.

## الغرض

نموذج عملي لمنصة إدارة متجر صغير، يصلح للعرض على عميل محتمل كدليل على خدمات الاستوديو.

## المعمارية

```
Browser ──► Next.js (App Router) ──► Supabase (Postgres + Auth + RLS)
                   │
                   └── signed webhook ──► n8n ──► Telegram
                                           │
                                           └──► Supabase (secret key)
```

## هيكل المجلد (ينشأ تدريجياً)

```
ecommerce-platform/
├── README.md               ← هذا الملف
├── web/                    ← تطبيق Next.js (اليوم 7)
├── supabase/
│   ├── migrations/         ← 001_schema … 006_security_fixes
│   └── queries.sql
└── docs/
    ├── architecture.md         (اليوم 1)
    ├── known-issues.md         (اليوم 11)
    ├── test-log.md             (اليوم 12)
    ├── debug-log.md            (اليوم 19)
    ├── input-inventory.md      (اليوم 20)
    ├── validation-rules.md     (اليوم 20)
    ├── rls-matrix.md           (اليوم 21)
    ├── secrets-inventory.md    (اليوم 22)
    ├── backup-runbook.md       (اليوم 23)
    ├── pre-deploy-checklist.md (اليوم 23)
    ├── security-report.md      (الأيام 20–23)
    └── admin-guide.md          (اليوم 27)
```

## المتطلبات الوظيفية

### Customer Side

| # | المتطلب | اليوم | معيار القبول |
|---|---------|------|---------------|
| C1 | عرض المنتجات | 7, 10 | المنتجات المفعّلة فقط، من قاعدة البيانات، مع حالة «نفدت الكمية» |
| C2 | البحث والتصنيف | 8, 10 | بحث بالاسم + فلتر تصنيف يعملان معاً؛ حالة «لا نتائج» |
| C3 | السلة | 8 | إضافة، تعديل كمية، حذف؛ تبقى بعد تحديث الصفحة |
| C4 | إرسال طلب | 9, 11, 21 | يتطلب تسجيل دخول؛ السعر والإجمالي يُحسبان في الخادم؛ العملية ذرّية |
| C5 | متابعة حالة الطلب | 11, 12 | العميل يرى طلباته فقط وحالتها كخط زمني |

### Admin Dashboard

| # | المتطلب | اليوم | معيار القبول |
|---|---------|------|---------------|
| A1 | دخول الإدارة | 11 | غير المدير لا يصل لأي مسار تحت `/admin` |
| A2 | إدارة المنتجات | 12 | إضافة، تعديل، تفعيل/تعطيل؛ التغيير يظهر في المتجر |
| A3 | إدارة الطلبات | 12 | قائمة بالأحدث، فلتر بالحالة، صفحة تفاصيل |
| A4 | تغيير الحالة | 12, 18 | فقط الانتقالات المسموحة؛ يصدر حدثاً للأتمتة |
| A5 | إحصائيات | 12 | طلبات اليوم، مبيعات 7 أيام، المعلّقة، منخفضة المخزون |
| A6 | حالة الأتمتة | 18 | `automation_state` لكل طلب + آخر سجلات الأتمتة |

### المتطلبات غير الوظيفية

| # | المتطلب | اليوم |
|---|---------|------|
| N1 | واجهة عربية RTL متجاوبة | 7 |
| N2 | TypeScript بوضع strict وبلا `any` | 4, 7 |
| N3 | كل مدخل خارجي له schema تحقق | 20 |
| N4 | RLS على كل الجداول ومصفوفة صلاحيات مختبَرة | 11, 21 |
| N5 | لا أسرار في المتصفح أو Git | 5, 22 |
| N6 | اختبارات آلية لمنطق العمل | 23 |
| N7 | تعطل الأتمتة لا يُفشل الطلب | 18 |

## خارج النطاق (عمداً)

بوابة دفع إلكتروني · ربط شحن · كوبونات · تقييمات المنتجات · رفع الصور (نستخدم روابط) · تعدد اللغات · تعدد البائعين · تطبيق جوال.
وُثِّق كل ذلك حتى لا يُعرض المشروع على أنه «متجر كامل الميزات».

## نموذج البيانات

المال يُخزَّن **بالبيسة** كعدد صحيح (1 ر.ع = 1000 بيسة) لتجنب أخطاء الكسور.

### `profiles` — جدول المستخدمين في مشروعنا

| العمود | النوع | ملاحظات |
|--------|-------|---------|
| `id` | uuid PK | = `auth.users.id` |
| `full_name` | text | |
| `phone` | text | |
| `role` | text | `customer` (افتراضي) \| `admin` — لا يغيّره المستخدم |
| `created_at` | timestamptz | |

### `products`

| العمود | النوع | ملاحظات |
|--------|-------|---------|
| `id` | bigint identity PK | |
| `name` | text | 2–120 حرفاً |
| `description` | text | اختياري |
| `price_baisa` | integer | ≥ 0 |
| `stock` | integer | ≥ 0 |
| `category` | text | |
| `image_url` | text | اختياري |
| `is_active` | boolean | soft delete |
| `created_at` | timestamptz | |

### `orders`

| العمود | النوع | ملاحظات |
|--------|-------|---------|
| `id` | uuid PK | |
| `user_id` | uuid FK → profiles | null للطلبات الخارجية |
| `customer_name` | text | |
| `customer_phone` | text | |
| `source` | text | `website` \| `external` |
| `status` | text | `pending` \| `confirmed` \| `shipped` \| `delivered` \| `cancelled` |
| `total_baisa` | integer | يُحسب في الخادم |
| `automation_state` | text | `queued` \| `notified` \| `failed` (اليوم 16) |
| `notified_at` | timestamptz | (اليوم 16) |
| `created_at`, `updated_at` | timestamptz | |

### `order_items`

| العمود | النوع | ملاحظات |
|--------|-------|---------|
| `id` | bigint identity PK | |
| `order_id` | uuid FK → orders | |
| `product_id` | bigint FK → products | |
| `qty` | integer | > 0 |
| `unit_price_baisa` | integer | السعر وقت الشراء |

### جداول الأتمتة (اليوم 16)

`webhook_events (event_id PK, event_type, source, order_id, status, received_at, processed_at)`
`automation_logs (id, workflow, execution_id, level, message, context jsonb, created_at)`

### انتقالات الحالة المسموحة

```
pending ──► confirmed ──► shipped ──► delivered
   │            │
   └────────────┴──► cancelled
```

## مصفوفة الصلاحيات المستهدفة (تُختبر في اليوم 21)

| الجدول | anon | العميل | المدير | n8n (secret key) |
|--------|------|--------|--------|-------------------|
| products | قراءة المفعّل | قراءة المفعّل | كل شيء | قراءة |
| profiles | — | قراءة صفّه؛ تعديل الاسم والهاتف فقط | قراءة الكل | — |
| orders | — | قراءة طلباته؛ الإنشاء عبر `place_order` فقط | قراءة الكل + تعديل الحالة | قراءة + كتابة |
| order_items | — | قراءة عناصر طلباته | قراءة الكل | كتابة |
| webhook_events | — | — | قراءة | كتابة |
| automation_logs | — | — | قراءة | كتابة |

## المعالم (Milestones)

| المعلم | اليوم | Tag |
|--------|------|-----|
| M1 — واجهة ببيانات ثابتة | 9 | — |
| M2 — MVP كامل محلياً | 12 | `v0.1-mvp` |
| M3 — مرتبط بالأتمتة | 18 | `v0.2-automation` |
| M4 — محصَّن ومنشور | 23 | `v1.0-demo` |

## قواعد العمل في هذا المشروع

1. كل ميزة في branch وتُدمج عبر Pull Request.
2. `npm run build` ينجح قبل كل دمج (و `npm test` بعد اليوم 23).
3. كل تغيير في قاعدة البيانات = ملف migration مرقّم. لا تعديل بالنقر دون توثيق.
4. أي سطر لا تستطيع شرحه لا يدخل `main`.
5. المشاكل المعروفة تُكتب في `docs/known-issues.md` ولا تُخفى.
