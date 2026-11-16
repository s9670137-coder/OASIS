# اليوم 9 — Next.js Fundamentals: Routing, Server vs Client, Server Functions

> **المرحلة:** 2 · **النوع:** 🟦 عادي · **الوقت:** 90 دقيقة · **المتطلب السابق:** اليوم 8

## 1. Learning Objective

- تنشئ صفحات ومسارات ديناميكية بنظام الملفات (App Router).
- تقرر لكل component: Server أم Client، ولماذا.
- تكتب Route Handler (REST endpoint) و Server Function.
- تفهم أين يعمل كل سطر من كودك.

## 2. Simple Explanation

Next.js يجعل مشروعاً واحداً يحتوي الـ Frontend والـ Backend معاً:

- **Server Component (الافتراضي):** يُنفَّذ في الخادم فقط. يستطيع قراءة قاعدة البيانات والأسرار. لا يستطيع استخدام `useState` أو `onClick`.
- **Client Component (`"use client"`):** يُرسَل كوده إلى المتصفح. يتفاعل مع المستخدم. لا يرى الأسرار.

القاعدة العملية: **ابدأ بـ Server Component، وأضف `"use client"` فقط للجزء الصغير الذي يحتاج تفاعلاً.**

ولتغيير البيانات (إنشاء طلب مثلاً) عندنا طريقتان:
- **Server Function:** دالة في الخادم تُستدعى من النموذج مباشرة — الأبسط لتطبيقنا.
- **Route Handler:** endpoint بعنوان URL (`/api/...`) — نحتاجه حين يكون المتصل **نظاماً خارجياً** مثل n8n.

## 3. Technical Explanation

| المصطلح | ملاحظة |
|---------|--------|
| App Router | التوجيه عبر مجلد `app/` |
| `page.tsx` | صفحة: `app/cart/page.tsx` → `/cart` |
| `layout.tsx` | هيكل مشترك يحيط بالصفحات |
| Dynamic segment | `app/products/[id]/page.tsx` → `/products/7` |
| `params` | في Next.js 15+ هي **Promise**: `const { id } = await params` |
| `loading.tsx` / `error.tsx` / `not-found.tsx` | حالات التحميل والخطأ وعدم الوجود |
| `<Link href>` | تنقل بلا إعادة تحميل |
| Server Component | الافتراضي؛ يمكن أن يكون `async` |
| Client Component | يبدأ ملفه بـ `"use client"` |
| Server Function | دالة `async` موسومة بـ `"use server"` |
| Route Handler | `app/api/.../route.ts` يصدّر `GET`, `POST`… |
| `revalidatePath` / `redirect` | تحديث الكاش / إعادة توجيه بعد تعديل |
| `proxy.ts` | (كان اسمه `middleware.ts` قبل Next.js 16) كود يعمل قبل كل طلب — نستخدمه يوم 11 |

> **تنبيه إصدارات:** كثير من الدروس القديمة وإجابات AI تستخدم `middleware.ts` و `params` غير async و مجلد `pages/`. إذا رأيت ذلك فالمصدر قديم. المرجع دائماً توثيق Next.js الرسمي.

## 4. Practical Example

Server Component يجلب بيانات مباشرة:

```tsx
// app/products/[id]/page.tsx
import { notFound } from "next/navigation";

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = findProduct(sampleProducts, Number(id));
  if (!product) notFound();
  return <h1>{product.name}</h1>;
}
```

Route Handler:

```ts
// app/api/health/route.ts
export async function GET() {
  return Response.json({ status: "ok", time: new Date().toISOString() });
}
```

Server Function تُستدعى من نموذج:

```tsx
// app/actions.ts
"use server";
export async function submitContact(formData: FormData) {
  const name = formData.get("name");
  console.log("on the server:", name); // يظهر في Terminal لا في المتصفح
}

// في صفحة:  <form action={submitContact}> ... </form>
```

## 5. Guided Exercise

1. أنشئ صفحة المنتج `/products/[id]` كما في المثال، واربط `ProductCard` بها عبر `<Link>`.
2. ضع `console.log("where am I?")` في `page.tsx` (Server) وفي `ProductCard` بعد جعله Client. أين يظهر كل منهما؟ اشرح لي.
3. أنشئ `/api/health` واختبره بـ `curl -i http://localhost:3000/api/health`.
4. أنشئ Server Function تستقبل نموذج العميل من صفحة السلة وتطبعه في Terminal. جرّب: هل تستطيع وضع `"use server"` function داخل ملف `"use client"`؟ اقرأ الخطأ.
5. زر «أضف للسلة» في صفحة المنتج: الصفحة Server Component والزر يحتاج `onClick`. كيف نحلها دون تحويل الصفحة كلها إلى client؟ (اقترح أولاً.)

## 6. Independent Challenge (بلا حل)

1. **Route Handler للمنتجات:** `GET /api/products` يعيد القائمة، ويدعم `?q=` للبحث و `?category=`. و `GET /api/products/[id]` يعيد منتجاً أو `404` مع `{ error: "..." }`.
2. **Server Function `placeOrder`:** تستقبل عناصر السلة (ids وكميات فقط) + بيانات العميل، تستدعي `createOrder` من Order Engine على `sampleProducts`، وتعيد النتيجة. اعرض الأخطاء في الصفحة، وعند النجاح فرّغ السلة ووجّه إلى `/orders/success`. (الحفظ الحقيقي غداً وبعد غد؛ اليوم الطلب يُطبع في Terminal فقط.)
3. أضف `not-found.tsx` و `loading.tsx` مناسبين.

## 7. Testing

- [ ] `curl "http://localhost:3000/api/products?q=lamp"` يعيد نتائج مطابقة؛ id غير موجود → `404`.
- [ ] `/products/99999` يعرض صفحة not-found.
- [ ] طلب بكمية أكبر من المخزون → رسالة خطأ من **الخادم** (عطّل تحقق المتصفح مؤقتاً لتتأكد).
- [ ] View Source للصفحة الرئيسية: هل أسماء المنتجات موجودة في HTML؟ لماذا هذا مهم لـ SEO؟
- [ ] `npm run build` ينجح.

## 8. Deliverable

متجر بصفحات: الرئيسية، المنتج، السلة، نجاح الطلب + REST endpoints + Server Function للطلب (ببيانات ثابتة).

## 9. Self Assessment

1. component يحتاج `onClick` — Server أم Client؟ وآخر يقرأ من قاعدة البيانات؟
2. متى نختار Route Handler بدل Server Function؟
3. هل Server Function آمنة تلقائياً لأنها في الخادم؟
4. لماذا نرسل للخادم ids وكميات فقط وليس الأسعار؟

<details><summary>الإجابات المختصرة</summary>

1. Client؛ Server.
2. عندما يستدعيها طرف خارج تطبيقنا (webhook، تطبيق آخر) أو نحتاج URL عاماً.
3. لا؛ هي عملياً endpoint عام يمكن استدعاؤه بأي مدخلات. يجب التحقق من المدخلات والصلاحيات داخلها.
4. لأن السعر يُؤخذ من مصدر الحقيقة في الخادم؛ ما يأتي من المتصفح غير موثوق.
</details>

## Business Link

Server Components تعني صفحات سريعة وقابلة للفهرسة في Google — وهذا ما يسأل عنه العميل فعلاً («هل سيظهر موقعي في البحث؟»). و Route Handlers هي ما يسمح لك ببيع «ربط موقعك بأنظمتك الأخرى».

## المراجع الرسمية

- Next.js — Getting Started (Project Structure → Updating Data): https://nextjs.org/docs/app/getting-started
- Next.js — Server and Client Components: https://nextjs.org/docs/app/getting-started/server-and-client-components
