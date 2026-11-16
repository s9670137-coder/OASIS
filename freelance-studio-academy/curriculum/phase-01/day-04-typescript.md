# اليوم 4 — TypeScript

> **المرحلة:** 1 · **النوع:** 🟦 عادي · **الوقت:** 90 دقيقة · **المتطلب السابق:** الأيام 2–3

## 1. Learning Objective

- تعرّف أنواع بيانات المشروع: `Product`, `CartItem`, `Order`, `OrderItem`, `OrderStatus`.
- تحوّل كود الأيام السابقة إلى TypeScript وتصلح الأخطاء التي يكشفها.
- تقرأ رسالة خطأ TypeScript وتفهمها.

## 2. Simple Explanation

TypeScript = JavaScript + **عقد** يحدد شكل البيانات. أنت تعرف هذا من C++: المترجم يرفض `int x = "hello"`. الفرق أن TypeScript يفحص وقت الكتابة فقط، ثم يُحذف ويبقى JavaScript عادي.

فائدته العملية لك: عندما يكتب AI كوداً، TypeScript يخبرك فوراً إذا كان يستخدم حقلاً غير موجود. هو شبكة أمان، وليس بديلاً عن الفهم.

**تنبيه مهم:** الأنواع **تختفي وقت التشغيل**. TypeScript لا يتحقق من بيانات قادمة من مستخدم أو API. هذا عمل الـ validation (اليوم 20).

## 3. Technical Explanation

| المصطلح | مثال |
|---------|------|
| Type annotation | `let qty: number = 1` |
| Type inference | `const qty = 1` (يُستنتج تلقائياً — لا تكتب النوع حين يُستنتج) |
| `type` alias | `type Product = { id: number; name: string }` |
| Optional property | `description?: string` |
| Union type | `type OrderStatus = "pending" \| "confirmed" \| "shipped"` |
| Array type | `Product[]` |
| Function types | `(cart: CartItem[]) => number` |
| `null` / `undefined` handling | `Product \| undefined` يجبرك على الفحص (narrowing) |
| Generics (قراءة فقط الآن) | `Promise<Product[]>` |
| `any` | يعطّل الفحص — ممنوع في مشروعنا. استخدم `unknown` ثم تحقق |
| `strict` mode | مفعّل دائماً في `tsconfig.json` |

`type` أم `interface`؟ كلاهما يعمل لوصف الكائنات. سنستخدم `type` في كل المشروع للتوحيد.

## 4. Practical Example

```ts
type OrderStatus = "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";

type Product = {
  id: number;
  name: string;
  price: number;
  stock: number;
  category: string;
  description?: string;
};

function findProduct(products: Product[], id: number): Product | undefined {
  return products.find((p) => p.id === id);
}

const p = findProduct([], 1);
console.log(p.name);   // ❌ خطأ: 'p' is possibly 'undefined'
console.log(p?.name);  // ✅
```

هذا الخطأ بالذات يمنع أشهر crash في JavaScript: `Cannot read properties of undefined`.

## 5. Guided Exercise

داخل `exercises/phase-01-order-engine/`:

```bash
npm install -D typescript tsx @types/node
npx tsc --init
```

- تأكد أن `"strict": true` في `tsconfig.json`.
- `npx tsx file.ts` لتشغيل الملف، و `npx tsc --noEmit` لفحص الأنواع فقط.

الخطوات:
1. أنشئ `types.ts` وعرّف `Product` و `OrderStatus` (انقلهما من المثال وافهمهما).
2. **أنت** تعرّف: `CartItem` (منتج + كمية)، `OrderItem` (يحفظ `unitPrice` وقت الشراء — لماذا برأيك؟ ناقشني)، و `Order`.
3. أعد تسمية `products.js` إلى `products.ts`، شغّل `npx tsc --noEmit`، وأصلح الأخطاء واحداً واحداً. لكل خطأ أخبرني: ماذا يقول، ولماذا هو محق.

## 6. Independent Challenge (بلا حل)

1. حوّل `cart.js` و `api.js` إلى TypeScript بلا `any` واحدة.
2. عرّف نوع نتيجة التحقق بحيث **يستحيل** كتابة `{ ok: true, errors: [...] }` — ابحث عن *discriminated union*.
3. مشكلة المال: `0.1 + 0.2 !== 0.3` في JavaScript. اقترح واكتب حلاً لتخزين الأسعار بحيث لا تقع أخطاء تقريب (تلميح: كم بيسة في الريال؟). اكتب `formatOMR(baisa: number): string`.
4. اكتب دالة `nextStatuses(status: OrderStatus): OrderStatus[]` تعيد الحالات المسموح الانتقال إليها (مثلاً: `delivered` لا تعود إلى `pending`).

## 7. Testing

- [ ] `npx tsc --noEmit` بلا أي خطأ.
- [ ] البحث عن `any` في المجلد يعيد صفراً.
- [ ] `formatOMR(1500)` → `"1.500 OMR"` و `formatOMR(5)` → `"0.005 OMR"`.
- [ ] إذا كتبت `status: "shiped"` (خطأ إملائي) يرفضه المترجم.

## 8. Deliverable

`types.ts` + الملفات الثلاثة محوّلة، و `tsc` نظيف.

## 9. Self Assessment

1. هل يحميك TypeScript من مستخدم يرسل `price: "abc"` إلى API؟ لماذا؟
2. لماذا يحفظ `OrderItem` السعر بدل قراءته من `Product`؟
3. ما الفرق بين `any` و `unknown`؟
4. ما فائدة union type لحالة الطلب بدل `string`؟

<details><summary>الإجابات المختصرة</summary>

1. لا؛ الأنواع تُحذف وقت التشغيل. نحتاج runtime validation.
2. لأن سعر المنتج قد يتغير لاحقاً، والطلب القديم يجب أن يحتفظ بسعره وقت الشراء.
3. `any` يسمح بكل شيء بلا فحص؛ `unknown` يمنعك من الاستخدام حتى تتحقق من النوع.
4. يمنع القيم الخاطئة والأخطاء الإملائية ويعطيك إكمالاً تلقائياً.
</details>

## Business Link

المشاريع المكتوبة بـ TypeScript أسهل في الصيانة — وهذا ما يجعل عقد الصيانة الشهري (اليوم 27) مربحاً بدل أن يكون كابوساً. كما أن تخزين المال بالبيسة (integers) تفصيل يكشف للعميل أنك تفهم الأنظمة المالية.

## المراجع الرسمية

- TypeScript Handbook — Everyday Types: https://www.typescriptlang.org/docs/handbook/2/everyday-types.html
- TypeScript Handbook — Narrowing: https://www.typescriptlang.org/docs/handbook/2/narrowing.html
