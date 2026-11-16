# Roadmap — خطة الأيام الثلاثين

## توزيع الوقت

| نوع اليوم | المدة | العدد | ملاحظات |
|-----------|-------|-------|---------|
| 🟦 عادي | 60–90 دقيقة | 22 | أيام الدراسة |
| 🟧 طويل | 2–2.5 ساعة | 4 | عطلة نهاية الأسبوع — أيام بناء المشروع (12، 17، 23، 30) |
| 🟩 خفيف | 30–60 دقيقة | 4 | مراجعة واختبار — يوم الراحة النسبي كل أسبوع (6، 13، 19، 27) |

المجموع ≈ 42 ساعة شاملة اختبارات المراحل (≈ 10 ساعات أسبوعياً). الأيام مرقّمة لا مؤرّخة: إذا فاتك يوم، **لا تضاعف** في اليوم التالي؛ أزِح الخطة يوماً.

## الخطة الكاملة

### المرحلة 0 — Foundations Block (10 جلسات، قبل اليوم 1)
أُضيفت بعد اختبار تحديد المستوى (≈ 3/30). **الأيام 1–30 أدناه لا تبدأ قبل اجتياز اختبار المرحلة 0 (≥ 70%).** المدة 60–75 دقيقة لكل جلسة، والتمارين بلا AI.
ناتج المرحلة: **صفحة متجر صغيرة بـ HTML/CSS/JS خالصة** + استعلامات SQL على بيانات تجريبية.

| الجلسة | الدرس | الناتج |
|--------|-------|--------|
| P0-1 | HTML: هيكل الصفحة والوسوم الدلالية | صفحة منتجات بثلاثة منتجات |
| P0-2 | CSS: selectors، box model، ألوان وخطوط | تنسيق الصفحة السابقة |
| P0-3 | CSS: Flexbox و Grid، RTL، تجاوب الجوال | شبكة بطاقات متجاوبة |
| P0-4 | JavaScript: متغيرات، أنواع، شروط، دوال | دوال حسابية صغيرة |
| P0-5 | JavaScript: arrays و objects (و const مع المصفوفات) | بيانات المنتجات والسلة |
| P0-6 | JavaScript: map / filter / find / reduce | بحث وتصفية وإجمالي |
| P0-7 | DOM والأحداث | عرض المنتجات من JS وزر «أضف للسلة» |
| P0-8 | SQL: SELECT / WHERE / ORDER BY / INSERT / UPDATE | استعلامات على جدول منتجات |
| P0-9 | SQL: JOIN / GROUP BY / Foreign Keys | استعلامات الطلبات والعملاء |
| P0-10 | مراجعة + اختبار المرحلة 0 | اجتياز الاختبار |

بعد المرحلة 0 يصبح اليوم 2 (JS) و اليوم 7 (React) مراجعة أسرع بدل أن يكونا تعلماً من الصفر. المدة الكلية للبرنامج ≈ 40–45 يوماً.

### المرحلة 1 — Web Development Foundations (الأيام 1–6)
ناتج المرحلة: **Order Engine** — منطق منتجات وطلبات مكتوب بـ TypeScript ومرفوع على GitHub.

| اليوم | النوع | الدرس | الناتج |
|------|------|-------|--------|
| 1 | 🟦 | بنية تطبيقات الويب + إعداد البيئة + DevTools | مخطط معمارية المتجر + بيئة جاهزة |
| 2 | 🟦 | JavaScript Core: variables, functions, arrays, objects | دوال المنتجات والسلة |
| 3 | 🟦 | Async/Await, Promises, HTTP, JSON | جلب منتجات من API حقيقي |
| 4 | 🟦 | TypeScript | أنواع Product / Order / OrderItem |
| 5 | 🟦 | Git & GitHub | repo منظم بـ commits واضحة |
| 6 | 🟩 | مراجعة + إكمال Order Engine + اختبار المرحلة 1 | اجتياز الاختبار |

### المرحلة 2 — Full Stack Development (الأيام 7–12)
ناتج المرحلة: **MVP يعمل محلياً** — واجهة متجر + لوحة إدارة + قاعدة بيانات + Auth + RLS.

| اليوم | النوع | الدرس | الناتج |
|------|------|-------|--------|
| 7 | 🟦 | React: Components, Props, State (داخل مشروع Next.js) | صفحة منتجات ببيانات ثابتة |
| 8 | 🟦 | Forms + State: البحث والسلة | بحث + سلة تعمل |
| 9 | 🟦 | Next.js: Routing, Server vs Client, Server Functions | صفحات منتج/سلة/طلباتي + route handler |
| 10 | 🟦 | PostgreSQL + Supabase: Schema & Relationships | 4 جداول + بيانات تجريبية + قراءة من Next.js |
| 11 | 🟦 | Authentication, Authorization, RLS | تسجيل دخول + إنشاء طلب + سياسات RLS |
| 12 | 🟧 | Admin Dashboard + اختبار المرحلة 2 | لوحة إدارة كاملة — MVP |

### المرحلة 3 — Automation Engineering (الأيام 13–18)
ناتج المرحلة: **Order Automation System** يعمل فعلياً ومرتبط بالمتجر.

| اليوم | النوع | الدرس | الناتج |
|------|------|-------|--------|
| 13 | 🟩 | مفهوم الأتمتة + توثيق حالتك الحالية في n8n | وصف workflow الحالي + مخطط النظام |
| 14 | 🟦 | Webhooks + HTTP Methods + HTTP Request node | webhook يستقبل طلباً ويرد |
| 15 | 🟦 | Validation + IF / Switch + Data Transformation | رفض الطلبات غير الصالحة بـ 400 |
| 16 | 🟦 | n8n ↔ Supabase + Notifications | حفظ الطلب + إشعار Telegram + تحديث الحالة |
| 17 | 🟧 | Error Handling + Logging + Idempotency + Retry | نظام يتحمل الفشل والتكرار |
| 18 | 🟦 | ربط المتجر بالأتمتة + اختبار End-to-End + اختبار المرحلة 3 | طلب من الموقع ← إشعار حقيقي |

### المرحلة 4 — Professional Engineering & Security (الأيام 19–23)
ناتج المرحلة: **Security Review Report** + مشروع مُحصَّن ومنشور.

| اليوم | النوع | الدرس | الناتج |
|------|------|-------|--------|
| 19 | 🟩 | تنظيم المشروع + Maintainable Code + Debugging | قائمة refactor + إصلاح خطأ مزروع |
| 20 | 🟦 | Input Validation + SQL Injection + XSS | Zod على كل المدخلات + اختبار التلاعب بالسعر |
| 21 | 🟦 | Auth Security + RLS Audit | اختبار الصلاحيات بثلاثة أدوار + إصلاحات |
| 22 | 🟦 | Environment Variables + API Security + Webhook Verification | توقيع HMAC بين المتجر و n8n |
| 23 | 🟧 | Basic Testing + Backup & Recovery + Deployment + اختبار المرحلة 4 | مشروع منشور + تقرير أمني |

### المرحلة 5 — Freelancing & Business Development (الأيام 24–27)
ناتج المرحلة: **ثلاث باقات خدمات مسعّرة** + قوالب SOW و Proposal.

| اليوم | النوع | الدرس | الناتج |
|------|------|-------|--------|
| 24 | 🟦 | اكتشاف مشكلات الشركات الصغيرة + العملاء المستهدفون | 10 مشكلات + 3 شرائح + أسئلة Discovery |
| 25 | 🟦 | تقدير الوقت + التسعير + الباقات الثلاث | `service-packages.md` و `pricing.md` بأرقامك |
| 26 | 🟦 | Scope of Work + Proposal + طلبات التعديل | عرض كامل لعميل افتراضي |
| 27 | 🟩 | التسليم + عقود الصيانة + التواصل + اختبار المرحلة 5 | Handover checklist + اجتياز الاختبار |

### المرحلة 6 — Personal Digital Studio Launch (الأيام 28–30)
ناتج المرحلة: **استراتيجية علامة معتمدة منك** + هيكل الموقع + خطة تسويق. (بناء الموقع نفسه بعد اعتماد الاستراتيجية — خارج الثلاثين يوماً.)

| اليوم | النوع | الدرس | الناتج |
|------|------|-------|--------|
| 28 | 🟦 | Brand Positioning + Audience + بدائل الاسم والهوية | قائمة مختصرة للنقاش — **لا اعتماد نهائي** |
| 29 | 🟦 | Service Catalog + Website Structure + Portfolio + النماذج | مخطط الموقع + Case Study |
| 30 | 🟧 | Client Acquisition + خطة السوق العماني + التقييم النهائي | خطة 30 يوماً قادمة + Capstone Demo |

## خريطة الاعتماديات (لا قفزات معرفية)

```
D1 بنية الويب ─► D3 HTTP/JSON ─► D9 Route Handlers ─► D14 Webhooks ─► D22 Webhook Verification
D2 JS ─► D4 TS ─► D7 React ─► D8 Forms/State ─► D9 Next.js ─► D12 Dashboard
D5 Git ─► (كل يوم بعده: commit) ─► D22 Secrets ─► D23 Deploy
D10 Schema ─► D11 Auth/RLS ─► D16 n8n↔Supabase ─► D21 RLS Audit
D15 Validation (n8n) ─► D20 Validation (Zod)
D17 Idempotency/Errors ─► D18 E2E ─► D23 Testing/Backup
D12 MVP + D18 Automation + D23 Security ─► D25 Pricing ─► D29 Portfolio ─► D30 Launch Plan
```

كل مفهوم يُستخدم في درس سبق شرحه في درس قبله. مثال: `fetch` (D3) قبل Server Functions (D9)؛ Foreign Keys (D10) قبل RLS (D11)؛ HTTP status codes (D3) قبل Respond to Webhook (D14).

## بوابات العبور (Gates)

لا ننتقل إلى مرحلة قبل تحقيق بوابة المرحلة السابقة:

| البوابة | الشرط |
|---------|-------|
| G1 (بعد D6) | اختبار المرحلة 1 ≥ 70% + Order Engine يعمل |
| G2 (بعد D12) | MVP يعمل + تشرح مسار طلب واحد من الزر إلى قاعدة البيانات |
| G3 (بعد D18) | 6 سيناريوهات E2E ناجحة (منها فشل وتكرار) |
| G4 (بعد D23) | تقرير أمني فيه ≥ 5 ثغرات مُختبرة ومُصلحة |
| G5 (بعد D27) | عرض (Proposal) كامل يجتاز الـ rubric |
| G6 (بعد D30) | Capstone ≥ 70/100 |

إذا لم تتحقق بوابة: نخصص يوم/يومي تعويض ونزيح الخطة. **تمديد البرنامج إلى 35 يوماً أفضل من عبور بوابة بلا إتقان.**
