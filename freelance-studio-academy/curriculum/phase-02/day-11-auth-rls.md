# اليوم 11 — Authentication, Authorization, RLS

> **المرحلة:** 2 · **النوع:** 🟦 عادي · **الوقت:** 90 دقيقة (درس كثيف — قد يمتد إلى 100) · **المتطلب السابق:** اليوم 10

## 0. تشخيص سريع

بجملة لكل واحد: ما الفرق بين Authentication و Authorization؟ وماذا يحدث لجدول فُعِّل عليه RLS بلا أي policy؟

## 1. Learning Objective

- تضيف تسجيل حساب ودخول وخروج.
- تكتب سياسات RLS للجداول الأربعة.
- تحفظ طلباً حقيقياً في قاعدة البيانات عبر Server Function.
- تحمي مسار `/admin`.

## 2. Simple Explanation

- **Authentication (المصادقة):** من أنت؟ ← تسجيل الدخول.
- **Authorization (التفويض):** ماذا يحق لك؟ ← الصلاحيات.

**RLS** = حارس على **كل صف** داخل قاعدة البيانات نفسها. حتى لو نسيتَ فحصاً في كود التطبيق، أو استدعى أحدهم الـ API مباشرة بالـ Publishable key (وهو مفتاح عام يراه الجميع)، القاعدة ترفض ما لا تسمح به السياسات.

لهذا السبب عادت قائمة المنتجات فارغة أمس: RLS مفعّل وبلا سياسة = لا أحد يرى شيئاً.

**فكّر هكذا:** الـ Publishable key موجود في متصفح كل زائر. افترض أن مهاجماً يملكه ويكتب استعلاماته بنفسه. الشيء الوحيد الذي يوقفه هو RLS.

## 3. Technical Explanation

| المصطلح | ملاحظة |
|---------|--------|
| Session / JWT | إثبات هوية موقَّع يُحفظ في cookies |
| `auth.uid()` | دالة SQL تعيد id المستخدم الحالي (أو null) |
| Roles: `anon` / `authenticated` | زائر / مسجَّل دخول |
| Policy | قاعدة: لأي عملية (`select/insert/update/delete`)، لأي role، بأي شرط |
| `using (...)` | شرط على الصفوف **الموجودة** (قراءة/تعديل/حذف) |
| `with check (...)` | شرط على الصف **الجديد/المعدَّل** (إدخال/تعديل) |
| `security definer` function | دالة تعمل بصلاحيات مالكها — تُستخدم بحذر |
| RBAC | صلاحيات حسب الدور (`customer` / `admin`) |
| `getClaims()` | التحقق من هوية المستخدم في الخادم — الموصى به في توثيق Supabase لحماية الصفحات |
| `proxy.ts` | يجدد الـ session قبل كل طلب |

**تحذير من توثيق Supabase:** لا تعتمد على `getSession()` في الخادم لقرارات الصلاحيات؛ الـ cookies يمكن تزويرها. استخدم `getClaims()` (أو `getUser()` عند الحاجة لبيانات محدَّثة).

## 4. Practical Example

```sql
alter table public.products enable row level security;

-- الجميع يقرأ المنتجات المفعّلة
create policy "products are publicly readable"
  on public.products for select
  to anon, authenticated
  using (is_active = true);

-- العميل يرى طلباته فقط
create policy "customers read own orders"
  on public.orders for select
  to authenticated
  using ((select auth.uid()) = user_id);
```

دالة تحدد المدير (نحتاجها لأن policy على `profiles` لا تستطيع الاستعلام من `profiles` نفسه دون recursion):

```sql
create function public.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;
```

## 5. Guided Exercise

1. **Auth في التطبيق:** اتبع دليل Supabase الرسمي لإضافة `proxy.ts` و `lib/supabase/proxy.ts`. ثم أنشئ `/login` و `/signup` بنموذجين و Server Functions تستخدم `signInWithPassword` و `signUp`. (للتطوير: عطّل Confirm email من إعدادات Auth أو استخدم بريداً حقيقياً — **قرار تتخذه أنت**؛ وسنعيد تفعيله قبل النشر.)
2. **Profile تلقائي:** أنشئ `003_profiles_trigger.sql` فيه trigger ينشئ صفاً في `profiles` عند كل تسجيل (النمط موثق في مرجع Supabase «Managing User Data»). اقرأه واشرح لي كل سطر.
3. **سياسات المنتجات:** طبّق المثال، وأضف — **أنت** — سياسات الإدخال/التعديل/الحذف للمدير فقط باستخدام `is_admin()`.
4. **اجعل نفسك مديراً:** `update public.profiles set role = 'admin' where id = '...';` من SQL Editor. (لماذا من هنا وليس من التطبيق؟)
5. **حماية `/admin`:** أنشئ `app/admin/layout.tsx` (Server Component) يتحقق من المستخدم ثم من `role`، ويوجّه غير المدير. ناقشني: لماذا هذا الفحص **لا يكفي وحده** ولماذا نحتاج RLS معه؟

## 6. Independent Challenge (بلا حل)

1. **اكتب سياسات `profiles`, `orders`, `order_items`** في `004_rls.sql` بحيث:
   - المستخدم يقرأ profile نفسه فقط؛ المدير يقرأ الكل.
   - العميل يقرأ طلباته وعناصرها؛ المدير يقرأ ويعدّل كل الطلبات.
   - العميل يُنشئ طلباً لنفسه فقط (`user_id` = هو).
   - لا أحد غير المدير يغيّر `status`.
   - `order_items`: القراءة تتبع ملكية الطلب الأب.

   اكتب أولاً **جدول صلاحيات** (من / أي جدول / أي عملية / الشرط) ثم حوّله إلى SQL.

2. **`placeOrder` الحقيقية:** عدّل Server Function من اليوم 9 لتصبح:
   - ترفض غير المسجّل.
   - تجلب المنتجات المطلوبة **من قاعدة البيانات** وتستدعي `createOrder`.
   - تُدخل الطلب ثم عناصره.
   - تعيد رقم الطلب.

3. **صفحة «طلباتي»** `/orders`: قائمة طلبات المستخدم بحالتها، وصفحة تفاصيل `/orders/[id]`.

**ملاحظة صادقة:** إدخال الطلب ثم العناصر في خطوتين ليس atomic — لو فشلت الثانية يبقى طلب بلا عناصر. دوّن هذا في `docs/known-issues.md`؛ سنصلحه يوم 21 بدالة قاعدة بيانات (transaction). وكذلك خصم المخزون.

## 7. Testing

أنشئ حسابين عميلين (A و B) وحساب مدير، واختبر:

- [ ] A يطلب → يظهر في «طلباتي» عند A ولا يظهر عند B.
- [ ] B يفتح `/orders/<id طلب A>` → not-found.
- [ ] زائر بلا دخول يفتح `/admin` → يُحوَّل. عميل عادي → يُحوَّل.
- [ ] **اختبار تجاوز التطبيق** — من Terminal، بلا تسجيل دخول:
  ```bash
  curl "$SUPABASE_URL/rest/v1/orders?select=*" -H "apikey: $PUBLISHABLE_KEY"
  ```
  المتوقع: `[]`. إن عادت بيانات فسياساتك خاطئة.
- [ ] الطلب يظهر في Table Editor بإجمالي صحيح.

## 8. Deliverable

Auth كامل + `004_rls.sql` + طلب حقيقي يُحفظ + صفحة طلباتي + `/admin` محمي.

## 9. Self Assessment

1. ما الفرق بين `using` و `with check`؟
2. فحصتَ الدور في `admin/layout.tsx`. لماذا لا يكفي؟
3. لماذا الـ Publishable key ليس سراً، ومع ذلك التطبيق آمن؟
4. لماذا لا نسمح للمستخدم بتحديث عمود `role` في profile نفسه؟ (سنختبر هذه الثغرة يوم 21.)
5. جدول عليه RLS مفعّل وبلا policies: ماذا يرى `anon`؟

<details><summary>الإجابات المختصرة</summary>

1. `using` يحدد الصفوف الموجودة المسموح الوصول لها؛ `with check` يتحقق من الصف بعد الإدخال/التعديل.
2. لأنه يحمي الصفحة فقط؛ البيانات يمكن طلبها مباشرة من Supabase API. RLS يحمي البيانات نفسها.
3. لأنه يعرّف المشروع فقط، وكل وصول به يمر عبر RLS.
4. لأنه سيرقّي نفسه إلى admin (privilege escalation).
5. لا شيء.
</details>

## Business Link

«من يرى ماذا» هو أول سؤال في أي نظام داخلي لشركة (موظف/مدير/محاسب). إتقان RLS يسمح لك ببيع أنظمة متعددة الأدوار بثقة. والأهم: حين يسألك عميل «هل بيانات زبائني آمنة؟» تملك إجابة تقنية تستطيع إثباتها أمامه بأمر `curl`.

## المراجع الرسمية

- Supabase — Row Level Security: https://supabase.com/docs/guides/database/postgres/row-level-security
- Supabase — Server-Side Auth for Next.js: https://supabase.com/docs/guides/auth/server-side/nextjs
