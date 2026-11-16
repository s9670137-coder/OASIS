# اختبار المرحلة 1 — Web Development Foundations

> **اليوم 6** · **الوقت:** 30 دقيقة · **الدرجة:** 40 · **النجاح:** 28 · بلا AI.

## الجزء 1 — نظري من الذاكرة (16 درجة، 12 دقيقة)

1. (2) ارسم مسار طلب من المتصفح إلى قاعدة البيانات في معماريتنا، وحدّد أين الـ Trust Boundary.
2. (2) ما الفرق بين `401` و `403`؟ أعط مثالاً من المتجر لكل منهما.
3. (2) متى يدخل `fetch` إلى `catch`؟ وماذا يجب أن تفعل لالتقاط `404`؟
4. (2) لماذا نخزّن الأسعار بالبيسة كأعداد صحيحة؟
5. (2) ما الفرق بين `any` و `unknown`؟
6. (2) هل يحمي TypeScript الخادم من مدخل خاطئ يرسله مستخدم؟ علّل.
7. (2) رُفع مفتاح سري إلى GitHub. ما الخطوات الصحيحة بالترتيب؟
8. (2) ما الدالة النقية (pure function) ولماذا كتبنا `createOrder` نقية؟

## الجزء 2 — قراءة كود (8 درجات، 6 دقائق)

9. (4) اذكر كل الأخطاء أو المشاكل في هذا الكود (هناك أربع على الأقل):

```ts
async function getCartTotal(cart: any, productIds: number[]) {
  let total = 0;
  productIds.forEach(async (id) => {
    const res = await fetch(`/api/products/${id}`);
    const product = await res.json();
    total += product.price * cart[id].qty;
  });
  return total;
}
```

10. (4) ما ناتج كل سطر `console.log`؟ ولماذا؟

```ts
const order = { id: 1, items: [{ qty: 1 }] };
const copy = { ...order };
copy.id = 2;
copy.items.push({ qty: 5 });
console.log(order.id);
console.log(order.items.length);
```

## الجزء 3 — عملي (16 درجة، 12 دقيقة)

في ملف جديد `assessment-01.ts` داخل Order Engine:

11. (8) اكتب:
```ts
function summarizeOrders(orders: Order[]): {
  totalBaisa: number;
  countByStatus: Record<OrderStatus, number>;
  topProductId: number | null;   // الأكثر مبيعاً بالكمية
}
```
تتعامل مع مصفوفة فارغة.

12. (4) اكتب 4 فحوصات `console.assert` تغطي: مصفوفة فارغة، طلب واحد، عدة حالات، وتعادل في الأكثر مبيعاً (حدّد سلوكك ووثّقه بتعليق).

13. (4) ارفع الحل في branch باسم `assessment/phase-01` بـ commits منفصلة (الدالة ثم الفحوصات) وافتح Pull Request.

## التصحيح

| الجزء | الدرجة | نتيجتك |
|-------|--------|--------|
| نظري | 16 | |
| قراءة كود | 8 | |
| عملي (بسلّم 0–4 لكل معيار) | 16 | |
| **المجموع** | **40** | |

بعد التسليم: أسألك عن سطرين من حلك.
