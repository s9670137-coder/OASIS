# اليوم 7 — React: Components, Props, State

> **المرحلة:** 2 · **النوع:** 🟦 عادي · **الوقت:** 90 دقيقة · **المتطلب السابق:** بوابة G1

## 1. Learning Objective

- تنشئ مشروع Next.js (سنستخدمه كبيئة React من اليوم الأول).
- تبني components وتمرر لها props.
- تعرض قائمة منتجات من مصفوفة.
- تستخدم `useState` لأول تفاعل.

## 2. Simple Explanation

React يقسم الواجهة إلى **قطع** (components)، كل قطعة دالة تأخذ بيانات (props) وتعيد واجهة. كقوالب HTML قابلة لإعادة الاستخدام، لكن مكتوبة بـ JavaScript.

الفكرة الأهم: **الواجهة = دالة للبيانات**. لا تقول «غيّر هذا العنصر» كما في DOM اليدوي؛ تغيّر البيانات (state) و React يعيد رسم ما تغيّر.

- **Props:** بيانات تأتي من الأب — للقراءة فقط.
- **State:** ذاكرة خاصة بالـ component — تغييرها يعيد الرسم.

## 3. Technical Explanation

| المصطلح | ملاحظة |
|---------|--------|
| Component | دالة اسمها يبدأ بحرف كبير وتعيد JSX |
| JSX | صيغة شبيهة بـ HTML داخل JS؛ `className` بدل `class`؛ `{}` لإدراج قيم JS |
| Props | `function ProductCard({ product }: { product: Product })` |
| `key` | معرّف فريد لكل عنصر في قائمة — استخدم `id` لا الـ index |
| `useState` | `const [count, setCount] = useState(0)` |
| Event handler | `onClick={() => setCount(count + 1)}` |
| Conditional rendering | `{stock === 0 && <span>نفد</span>}` |
| Re-render | إعادة تنفيذ دالة الـ component عند تغيّر state أو props |
| `"use client"` | توجيه في Next.js: هذا الملف يعمل في المتصفح (مطلوب لأي component يستخدم state أو events — الشرح الكامل اليوم 9) |

## 4. Practical Example

```tsx
type Props = { product: Product };

export function ProductCard({ product }: Props) {
  const outOfStock = product.stock === 0;
  return (
    <article className={styles.card}>
      <h3>{product.name}</h3>
      <p>{formatOMR(product.priceBaisa)}</p>
      {outOfStock && <span className={styles.badge}>نفدت الكمية</span>}
    </article>
  );
}
```

ولعرض قائمة:

```tsx
{products.map((p) => <ProductCard key={p.id} product={p} />)}
```

## 5. Guided Exercise

**أ) إنشاء المشروع** (من جذر الـ repo):

```bash
cd freelance-studio-academy/projects/ecommerce-platform
npx create-next-app@latest web
```

سيطرح أسئلة — **اقرأ كل سؤال** واختر: TypeScript ✅ · ESLint ✅ · Tailwind CSS ❌ · App Router ✅. (صياغة الأسئلة تتغير بين الإصدارات؛ إذا ظهر سؤال لا تفهمه، اسألني قبل الإجابة.)

```bash
cd web && npm run dev
```

افتح `http://localhost:3000`.

**ب)** انقل `types.ts` و `formatOMR` من Order Engine إلى `web/lib/`.

**ج)** أنشئ `web/lib/sample-products.ts` فيه 8 منتجات وهمية (بيانات مختلَقة فقط).

**د)** أنشئ `web/components/ProductCard.tsx` مع `ProductCard.module.css` — أنت تكتب، وأنا أراجع.

**هـ)** اعرض القائمة في `app/page.tsx` داخل CSS grid.

**و)** اجعل الصفحة RTL: في `app/layout.tsx` عدّل `<html lang="ar" dir="rtl">`.

## 6. Independent Challenge (بلا حل)

1. أنشئ component باسم `QuantityPicker` فيه زران (+ / −) ورقم. الحد الأدنى 1 والحد الأعلى يأتي من prop اسمها `max`. الزر يتعطل (`disabled`) عند الحد.
2. أنشئ `CategoryFilter`: أزرار للتصنيفات (تُستخرج من المنتجات بلا تكرار)؛ الضغط على تصنيف يعرض منتجاته فقط. **فكّر:** أين يجب أن تعيش الـ state — في `CategoryFilter` أم في الأب؟ اكتب إجابتك قبل الكود.
3. أضف حالة «لا توجد منتجات» (empty state).

## 7. Testing

- [ ] لا تحذيرات في Console (خاصة تحذير `key`).
- [ ] `QuantityPicker` لا ينزل تحت 1 ولا يتجاوز `max`.
- [ ] الفلتر يعمل، وزر «الكل» يعيد كل المنتجات.
- [ ] `npm run build` ينجح (هذا يفحص TypeScript و ESLint معاً).

## 8. Deliverable

صفحة رئيسية تعرض المنتجات مع فلتر تصنيف، مرفوعة في PR.

## 9. Self Assessment

1. ما الفرق بين props و state؟
2. لماذا لا نكتب `count = count + 1` مباشرة ونستخدم `setCount`؟
3. لماذا `key={index}` اختيار سيئ لقائمة قابلة للحذف والترتيب؟
4. component يعرض سعراً بعد الخصم محسوباً من `price` و `discount`: هل نخزّن الناتج في state؟

<details><summary>الإجابات المختصرة</summary>

1. props تأتي من الأب وللقراءة فقط؛ state داخلية وتتغير عبر الـ setter.
2. لأن React لا يعرف بالتغيير فلا يعيد الرسم، والمتغير يُعاد تهيئته في كل render.
3. لأن الـ index يتغير عند الحذف/الترتيب فيخلط React بين العناصر وحالاتها.
4. لا؛ نحسبه أثناء الـ render. القيمة المشتقة لا تُخزَّن في state.
</details>

## Business Link

الـ components هي ما يجعل التسعير ممكناً: `ProductCard` تبنيها مرة وتستخدمها في كل متجر قادم. مع الوقت تتكوّن لديك مكتبة قطع تختصر مشروع 40 ساعة إلى 25 — والفرق ربح لك، لا تخفيض للعميل.

## المراجع الرسمية

- React — Quick Start: https://react.dev/learn
- React — Thinking in React: https://react.dev/learn/thinking-in-react
