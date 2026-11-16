# اختبار المرحلة 4 — Professional Engineering & Security

> **اليوم 23** · **الوقت:** 50 دقيقة · **الدرجة:** 50 · **النجاح:** 35 · بلا AI. الاختبارات العملية على مشروعك التجريبي فقط.

## الجزء 1 — نظري من الذاكرة (18 درجة، 12 دقيقة)

1. (2) اذكر خطوات الـ debugging الخمس.
2. (2) لماذا نعزل منطق العمل في `lib/domain` بلا React ولا Supabase؟
3. (2) اشرح SQL Injection: لماذا توجد، كيف تُستغل، كيف تُمنع — بثلاث جمل.
4. (2) React يهرّب النصوص تلقائياً. اذكر حالتين يحدث فيهما XSS مع ذلك.
5. (2) لماذا لا تحمي سياسة «المستخدم يعدّل صفّه» عمود `role`؟ واذكر حلاً.
6. (2) ما الفرق بين IDOR و privilege escalation؟ مثال من مشروعنا لكلٍّ.
7. (2) ما الذي يضيفه توقيع HMAC مع timestamp فوق سر مشترك في header؟
8. (2) ماذا تفعل البادئة `NEXT_PUBLIC_`؟ ومتى تكون خطأً أمنياً؟
9. (2) متى تعتبر أن لديك نسخة احتياطية حقيقية؟ وما RPO؟

## الجزء 2 — مراجعة أمنية لكود (16 درجة، 15 دقيقة)

10. حدّد كل ثغرة، صنّف خطورتها (حرجة / عالية / متوسطة)، واكتب الإصلاح:

```ts
// app/api/orders/[id]/route.ts
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_SECRET_KEY!
);

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { data } = await supabase.from("orders").select("*, profiles(*)").eq("id", id).single();
  return Response.json(data);
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const { data, error } = await supabase.from("orders").update(body).eq("id", id).select();
  if (error) return Response.json({ error: error.message, details: error }, { status: 500 });
  return Response.json(data);
}
```

```sql
create policy "users manage orders" on public.orders
  for all to authenticated using (true) with check (true);
```

(توجد ست مشاكل على الأقل. 2 درجة لكل مشكلة صحيحة مع إصلاحها، بحد أقصى 16.)

## الجزء 3 — عملي (16 درجة، 23 دقيقة)

11. (6) **اختبارات:** اكتب 5 اختبارات Vitest لدالة `nextStatuses` و `placeOrderSchema`. يجب أن يفشل أحدها على الأقل إذا عطّلتُ سطراً أختاره من الكود.
12. (6) **صلاحيات:** سأعطيك عملية واحدة لم تختبرها في مصفوفة RLS. اكتب المتوقع، اختبرها بـ curl بتوكن عميل، وأصلح إن لزم بـ migration.
13. (4) **توقيع:** أرسل بـ curl إلى مستقبِل الـ webhook الموقَّع: طلباً صحيحاً، طلباً بجسم معدَّل، وطلباً بـ timestamp قديم. أرني الأكواد الثلاثة.

## التصحيح

| الجزء | الدرجة | نتيجتك |
|-------|--------|--------|
| نظري | 18 | |
| مراجعة كود | 16 | |
| عملي | 16 | |
| **المجموع** | **50** | |

## بوابة G4 (مع الاختبار)

`security-report.md` نهائي وفيه ≥ 5 ثغرات، لكل واحدة: لماذا وُجدت، كيف استُغلت في بيئة الاختبار، الإصلاح، وإثبات الإصلاح + قسم «بنود مفتوحة» صادق.

**Rubric التقرير (20 درجة تُضاف لتقييم البوابة لا للاختبار):**

| المعيار | الدرجة |
|---------|--------|
| ملخص تنفيذي يفهمه غير تقني | 3 |
| كل ثغرة موصوفة بسببها الجذري لا بعَرَضها | 5 |
| خطوات الاستغلال قابلة للإعادة | 4 |
| الإصلاح يعالج السبب + دليل بعد الإصلاح | 5 |
| البنود المفتوحة مذكورة بصراحة | 3 |
