# اليوم 20 — Input Validation, SQL Injection, XSS

> **المرحلة:** 4 · **النوع:** 🟦 عادي · **الوقت:** 90 دقيقة · **المتطلب السابق:** اليوم 19

> **بيئة آمنة:** كل الاختبارات على مشروعك التجريبي وبياناتك الوهمية فقط. اختبار نظام لا تملكه دون إذن كتابي مخالفة قانونية وأخلاقية — ولا استثناء لذلك.

## 1. Learning Objective

- تتحقق من كل مدخل يصل الخادم بـ schema واحدة موحّدة (Zod).
- تفهم SQL Injection: لماذا توجد، كيف تُستغل، وكيف تُمنع.
- تفهم XSS ولماذا React يحميك افتراضياً ومتى لا يحميك.
- تختبر التلاعب بالسعر والكمية على مشروعك.

## 2. Simple Explanation

جذر معظم الثغرات واحد: **النظام يعامل بيانات المستخدم كأنها تعليمات.**

- **SQL Injection:** نص المستخدم يُلصق داخل استعلام فيصبح جزءاً من الأمر.
- **XSS:** نص المستخدم يُعرض في الصفحة فيُنفَّذ كـ JavaScript في متصفح شخص آخر.
- **Parameter tampering:** المستخدم يغيّر قيمة لم تتوقع أن يغيّرها (السعر، `user_id`).

والعلاج بمبدأين:
1. **لا تثق بأي مدخل:** تحقق من الشكل والقيم عند حدود الخادم.
2. **افصل البيانات عن التعليمات:** parameterized queries، و escaping عند العرض.

## 3. Technical Explanation

| المصطلح | ملاحظة |
|---------|--------|
| Validation | رفض ما لا يطابق القواعد |
| Sanitization | تنظيف المدخل (trim، إزالة ما لا يلزم) |
| Allowlist vs Denylist | حدّد المسموح فقط — لا تحاول حصر الممنوع |
| Zod | مكتبة schema validation وقت التشغيل؛ تُشتق منها أنواع TypeScript |
| `safeParse` | يعيد `{ success, data }` أو `{ success: false, error }` بلا رمي |
| SQL Injection | حقن أوامر SQL عبر مدخل |
| Parameterized query | القيم تُرسل منفصلة عن نص الاستعلام |
| XSS (Stored / Reflected) | حقن سكربت يُخزَّن / ينعكس في الصفحة |
| Output encoding / escaping | تحويل الرموز الخاصة عند العرض |
| `dangerouslySetInnerHTML` | يتجاوز حماية React — الاسم تحذير |
| Mass assignment | قبول كائن كامل من المستخدم وحفظه بكل حقوله |

**أين أنت محمي وأين لست محمياً:**

| المكان | الحالة |
|--------|--------|
| `supabase.from("x").eq("name", q)` | القيم تُمرَّر كمعاملات — آمن من SQL Injection |
| React يعرض `{product.name}` | يُهرَّب تلقائياً — آمن من XSS |
| دالة PL/pgSQL تبني SQL بضم النصوص ثم `execute` | **غير آمن** |
| `.or(\`name.ilike.%${q}%\`)` بنص مستخدم خام | **خطر:** فواصل وأقواس في `q` تغيّر معنى الفلتر |
| `dangerouslySetInnerHTML` بنص مستخدم | **غير آمن** |
| `<a href={userUrl}>` بلا فحص | خطر: `javascript:` URLs |
| `.insert(body)` بجسم الطلب كما هو | Mass assignment |

## 4. Practical Example

**لماذا توجد SQL Injection** — دالة مكتوبة بالخطأ الشائع:

```sql
-- ❌ للدراسة في بيئة الاختبار فقط
create function public.search_products_unsafe(q text) returns setof public.products
language plpgsql as $$
begin
  return query execute
    'select * from public.products where name ilike ''%' || q || '%''';
end $$;
```

لو أرسل المستخدم: `%' or '1'='1` يصبح الشرط صحيحاً دائماً فتعود كل الصفوف، ومنها غير المفعّلة. المدخل خرج من موضع «القيمة» إلى موضع «الأمر».

الإصلاح — القيمة تبقى قيمة:

```sql
-- ✅
return query select * from public.products
  where name ilike '%' || q || '%';
-- أو مع SQL ديناميكي:  execute '... where name ilike $1' using '%' || q || '%';
```

**Zod schema:**

```ts
import { z } from "zod";

export const orderItemSchema = z.object({
  productId: z.number().int().positive(),
  qty: z.number().int().min(1).max(99),
});
```

## 5. Guided Exercise

1. **مختبر SQL Injection:** أنشئ الدالة غير الآمنة في مشروعك التجريبي. استدعها من SQL Editor بمدخل عادي ثم بالمدخل الخبيث. صف لي بكلماتك ما حدث للاستعلام النهائي. ثم اكتب النسخة الآمنة وكرر الاختبار. **احذف الدالة غير الآمنة بعد الانتهاء.**
2. **Zod على الطلب:**
   ```bash
   npm install zod
   ```
   أنشئ `lib/validation/order.ts`. ابدأ من `orderItemSchema` و**أنت** تكتب `placeOrderSchema` (العناصر 1–50، الاسم، الهاتف العماني 8 أرقام). استخدم `safeParse` أول سطر في `placeOrder` وأعد الأخطاء منسّقة لكل حقل.
3. **اشتقّ النوع من الـ schema** (`z.infer`) بدل تعريفه مرتين. لماذا هذا أفضل؟

## 6. Independent Challenge (بلا حل)

**أ) غطِّ كل المداخل.** اكتب في `docs/input-inventory.md` جدولاً بكل نقطة يدخل منها مدخل خارجي للخادم (كل Server Function، كل Route Handler، كل `searchParams` و `params`)، ثم أضف schema لكل واحدة. لا مدخل بلا schema.

**ب) هاجم مشروعك** — نفّذ كل اختبار، دوّن النتيجة، وأصلح ما ينجح:

| # | الهجوم | كيف |
|---|--------|-----|
| 1 | تلاعب بالسعر | عدّل `localStorage` أو استدعِ الـ Server Function بسعر مضاف |
| 2 | كمية سالبة / كسرية / ضخمة | `-5`، `1.5`، `999999999` |
| 3 | منتج معطَّل | اطلب `product_id` لمنتج `is_active = false` |
| 4 | Mass assignment | أرسل حقولاً إضافية: `status: "delivered"`, `user_id` لشخص آخر, `total_baisa: 1` |
| 5 | XSS مخزَّن | اسم عميل: `<img src=x onerror=alert(1)>` — هل يُنفَّذ في لوحة الإدارة؟ وفي إشعار Telegram؟ |
| 6 | فلتر البحث | إن كنت تستخدم `.or(...)` بنص خام: جرّب `q` يحتوي فاصلة وأقواساً |
| 7 | `searchParams` | `/admin/orders?status=<قيمة غير معرّفة>` |
| 8 | id غير صالح | `/orders/not-a-uuid` — خطأ 500 أم not-found نظيف؟ |

**ج)** وحّد القواعد: قواعد الهاتف والكمية في Zod (المتجر) وفي Code node (n8n) يجب أن تتطابق. اكتب في `docs/validation-rules.md` مرجعاً واحداً لهما.

## 7. Testing

- [ ] الهجمات الثمانية موثّقة: المحاولة، النتيجة قبل الإصلاح، الإصلاح، النتيجة بعده.
- [ ] `input-inventory.md` كامل وكل بند مرتبط بـ schema.
- [ ] الدالة غير الآمنة محذوفة من القاعدة.
- [ ] رسائل الخطأ للمستخدم لا تكشف تفاصيل داخلية (أسماء جداول، stack traces).

## 8. Deliverable

Schemas لكل المداخل + أول قسم من **التقرير الأمني** `projects/ecommerce-platform/docs/security-report.md`.

## 9. Self Assessment

1. TypeScript يقول إن `qty` من نوع `number`. لماذا نحتاج Zod؟
2. اشرح SQL Injection بجملة، وعلاجها بجملة.
3. لماذا allowlist أفضل من denylist؟
4. React يهرّب النصوص تلقائياً. اذكر حالتين يحدث فيهما XSS مع ذلك.
5. ما خطورة `.insert(body)`؟

<details><summary>الإجابات المختصرة</summary>

1. الأنواع تُحذف وقت التشغيل؛ القيمة الفعلية قد تكون أي شيء.
2. مدخل المستخدم يُدمج في نص الاستعلام فيُنفَّذ كأمر؛ العلاج تمرير القيم كمعاملات منفصلة.
3. لأنك لا تستطيع حصر كل الأشكال الخبيثة، لكنك تعرف بدقة ما هو الصالح.
4. `dangerouslySetInnerHTML` بنص مستخدم؛ و `href` بقيمة `javascript:`.
5. يسمح للمستخدم بتعيين حقول لم تقصدها مثل `status` أو `user_id`.
</details>

## Business Link

- خدمة مستقلة: **«فحص أمني أساسي لموقع قائم»** بتقرير مثل الذي تكتبه الآن. كن دقيقاً في تسميتها: «مراجعة أمنية أساسية» لا «اختبار اختراق» — الثانية تخصص له شهاداته وعقوده، ولم تبلغه بعد.
- قاعدة تعاقدية: لا تختبر أي نظام لعميل قبل **إذن كتابي** يحدد النطاق.

## المراجع الرسمية

- OWASP Top 10: https://owasp.org/www-project-top-ten/
- Zod — Documentation: https://zod.dev/
