# اليوم 10 — PostgreSQL + Supabase: Schema و Relationships

> **المرحلة:** 2 · **النوع:** 🟦 عادي · **الوقت:** 90 دقيقة · **المتطلب السابق:** اليوم 9

## 0. تشخيص سريع (SQL)

اكتب دون بحث، على جدولين `orders(id, user_id, total)` و `users(id, name)`:
1. أسماء المستخدمين مع عدد طلباتهم، بمن فيهم من لا طلبات له.
2. مجموع مبالغ الطلبات لكل مستخدم مجموعُه أكبر من 10.

إن أصبت الاثنين (LEFT JOIN + GROUP BY + HAVING) نختصر القسم 3.

## 1. Learning Objective

- تصمم schema المشروع بأربعة جداول وعلاقاتها.
- تكتبه SQL وتحفظه في الـ repo كـ migration.
- تقرأ البيانات من Supabase داخل Server Component.

## 2. Simple Explanation

قاعدة البيانات العلائقية = جداول مترابطة بمفاتيح.
- الطلب الواحد **يحتوي** عدة عناصر (one-to-many).
- المنتج الواحد يظهر في عدة طلبات، والطلب فيه عدة منتجات (many-to-many) — يُحل بجدول وسيط `order_items`.

**Supabase** = PostgreSQL مستضاف + نظام مستخدمين (Auth) + API تلقائي للجداول.

**لماذا `profiles` وليس `users`؟** Supabase يدير المستخدمين في جدول داخلي `auth.users` لا نعدّله. بياناتنا الإضافية (الاسم، الدور) نضعها في `public.profiles` مرتبطاً به بالمفتاح نفسه. هذا هو جدول «Users» في مشروعنا.

## 3. Technical Explanation

| المصطلح | ملاحظة |
|---------|--------|
| Primary Key (PK) | معرّف فريد للصف |
| Foreign Key (FK) | عمود يشير إلى PK في جدول آخر |
| Constraint | قاعدة تفرضها قاعدة البيانات: `not null`, `unique`, `check` |
| `on delete cascade / restrict` | ماذا يحدث للأبناء عند حذف الأب |
| `uuid` / `bigint identity` | نوعا المعرّف — uuid للطلبات (غير قابل للتخمين)، رقم للمنتجات |
| `timestamptz` | وقت مع منطقة زمنية — استخدمه دائماً |
| Index | فهرس يسرّع البحث |
| Migration | ملف SQL مرقّم يوثق تغيير الـ schema |
| JOIN | دمج جداول في استعلام |
| Publishable key | مفتاح عام للمتصفح (`sb_publishable_...`) — بديل `anon` القديم |
| Secret key | مفتاح خادم يتجاوز RLS (`sb_secret_...`) — بديل `service_role` القديم. **لا يدخل المتصفح أبداً** |

> **تحقق:** Supabase ينتقل من مفاتيح `anon` / `service_role` القديمة إلى Publishable / Secret، وتوثيق n8n يذكر أن المفاتيح القديمة ستُعطَّل نهاية 2026. استخدم المفاتيح الجديدة من البداية، وراجع صفحة API Keys في لوحة مشروعك.

تصميم الجداول (التفاصيل الكاملة في `projects/ecommerce-platform/README.md`):

```
profiles (id → auth.users.id, full_name, phone, role)
products (id, name, description, price_baisa, stock, category, image_url, is_active)
orders   (id uuid, user_id → profiles.id, customer_name, customer_phone,
          source, status, total_baisa, created_at, updated_at)
order_items (id, order_id → orders.id, product_id → products.id, qty, unit_price_baisa)
```

## 4. Practical Example

```sql
create table public.products (
  id          bigint generated always as identity primary key,
  name        text not null check (char_length(name) between 2 and 120),
  description text,
  price_baisa integer not null check (price_baisa >= 0),
  stock       integer not null default 0 check (stock >= 0),
  category    text not null,
  image_url   text,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now()
);
```

لاحظ الـ `check`: حتى لو أخطأ كود التطبيق، قاعدة البيانات ترفض سعراً سالباً. **الدفاع على عدة طبقات.**

## 5. Guided Exercise

1. **أنت** تنشئ مشروعاً جديداً في Supabase (الخطة المجانية) باسم تجريبي. لا تستخدم مشروعاً فيه بيانات حقيقية. دوّن الـ Project URL والـ Publishable key.
2. أنشئ `projects/ecommerce-platform/supabase/migrations/001_schema.sql`. انسخ جدول `products` من المثال وافهم كل سطر.
3. **أنت** تكتب الجداول الثلاثة الباقية. قرارات أريدك أن تتخذها وتبررها لي:
   - `orders.user_id`: `not null` أم يقبل null؟ (تذكّر: سنستقبل لاحقاً طلبات من قنوات خارجية عبر n8n بلا حساب مستخدم.)
   - `orders.status`: كيف تقيّده بالقيم الخمس؟
   - ماذا يحدث لـ `order_items` عند حذف طلب؟ وعند حذف منتج له طلبات؟
4. شغّل الملف في SQL Editor. ثم أنشئ `002_seed.sql` لإدخال 8 منتجات تجريبية.
5. ثبّت الحزم واربط المشروع:
   ```bash
   npm install @supabase/supabase-js @supabase/ssr
   ```
   أنشئ `web/.env.local`:
   ```
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...
   ```
   ثم أنشئ `lib/supabase/client.ts` و `lib/supabase/server.ts` **من توثيق Supabase الرسمي** (المرجع الأول أسفل الصفحة). اقرأ الملفين واشرح لي: لماذا عميلان مختلفان؟
6. في الصفحة الرئيسية استبدل `sampleProducts` بـ:
   ```ts
   const supabase = await createClient();
   const { data: products, error } = await supabase
     .from("products").select("*").eq("is_active", true).order("name");
   ```

**غالباً ستحصل على قائمة فارغة بلا خطأ.** لا تبحث عن الحل؛ هذا مقصود، وهو مدخل درس الغد. (تلميح: ابحث عن حالة RLS للجدول.) حل مؤقت لليوم فقط: أضف policy قراءة عامة للمنتجات — سأعطيك سطرها وسنفهمه غداً.

## 6. Independent Challenge (بلا حل)

اكتب في `projects/ecommerce-platform/supabase/queries.sql` استعلامات تجيب عن (أدخل بيانات تجريبية يدوياً للطلبات أولاً):

1. كل الطلبات مع اسم العميل وعدد العناصر في كل طلب.
2. أكثر 3 منتجات مبيعاً بالكمية.
3. إجمالي المبيعات لكل يوم في آخر 7 أيام (بالريال لا بالبيسة).
4. المنتجات التي لم تُطلب قط.
5. تحقق سلامة: طلبات يختلف `total_baisa` فيها عن مجموع عناصرها.

ثم في التطبيق: اجعل صفحة المنتج `/products/[id]` والبحث يقرآن من Supabase.

## 7. Testing

- [ ] محاولة إدخال منتج بسعر `-1` من SQL Editor تفشل.
- [ ] محاولة إدخال `order_item` لطلب غير موجود تفشل (FK).
- [ ] الاستعلامات الخمسة تعيد نتائج تتحقق منها يدوياً.
- [ ] الصفحة الرئيسية تعرض منتجات قاعدة البيانات.
- [ ] `.env.local` غير موجود في `git status`.

## 8. Deliverable

ملفا migration + `queries.sql` + المتجر يقرأ من قاعدة بيانات حقيقية.

## 9. Self Assessment

1. لماذا `order_items` جدول مستقل وليس عمود JSON داخل `orders`؟
2. لماذا نخزّن `unit_price_baisa` في `order_items`؟
3. ما الفرق بين Publishable key و Secret key؟ وأيهما يوضع في `NEXT_PUBLIC_`؟
4. ما فائدة حفظ الـ schema كملفات SQL في Git بدل إنشائه بالنقر؟

<details><summary>الإجابات المختصرة</summary>

1. لنستعلم ونجمّع ونفرض القيود والعلاقات (FK) على مستوى العنصر.
2. لحفظ السعر وقت الشراء حتى لو تغير سعر المنتج.
3. Publishable عام ويخضع لـ RLS؛ Secret يتجاوز RLS ويبقى في الخادم. فقط Publishable يوضع في `NEXT_PUBLIC_`.
4. إعادة بناء القاعدة في أي وقت، تتبع التغييرات، ونقلها لمشروع عميل جديد.
</details>

## Business Link

تصميم الـ schema هو أول ما تفعله بعد جلسة اكتشاف مع العميل: «ما الأشياء التي تديرها؟ وما علاقتها ببعضها؟». schema نظيف = تقارير سهلة لاحقاً، والتقارير خدمة إضافية تُباع.

**تنبيه تكلفة:** في الخطة المجانية يتوقف المشروع مؤقتاً بعد فترة عدم نشاط وعدد المشاريع محدود (**تحقق** من صفحة الأسعار الحالية). مناسب للتعلم والعروض؛ لمشروع عميل حقيقي احسب تكلفة الخطة المدفوعة ضمن عرضك.

## المراجع الرسمية

- Supabase — Server-Side Auth for Next.js (إنشاء العميلين): https://supabase.com/docs/guides/auth/server-side/nextjs
- Supabase — Tables and Data: https://supabase.com/docs/guides/database/tables
