# اليوم 8 — Forms و State: البحث والسلة

> **المرحلة:** 2 · **النوع:** 🟦 عادي · **الوقت:** 90 دقيقة · **المتطلب السابق:** اليوم 7

## 1. Learning Objective

- تبني حقول إدخال متحكَّماً بها (controlled inputs).
- تدير state مشتركة بين عدة components (السلة).
- تحفظ السلة في `localStorage` وتفهم متى نحتاج `useEffect`.
- تعرض أخطاء النموذج للمستخدم.

## 2. Simple Explanation

- **النموذج في React:** قيمة الحقل تعيش في state، والحقل يعرضها فقط. كل ضغطة مفتاح تحدّث الـ state.
- **رفع الحالة (Lifting state up):** إذا احتاج component-ان البيانات نفسها (زر «أضف للسلة» وأيقونة عدد السلة)، نضع الـ state في أقرب أب مشترك.
- **Context:** عندما يصبح الأب المشترك بعيداً جداً، نضع البيانات في «مخزن» يصل له أي component تحته دون تمرير props عبر كل الطبقات.

## 3. Technical Explanation

| المصطلح | ملاحظة |
|---------|--------|
| Controlled input | `<input value={q} onChange={(e) => setQ(e.target.value)} />` |
| `onSubmit` + `preventDefault` | منع إعادة تحميل الصفحة عند الإرسال |
| Lifting state up | نقل state إلى الأب المشترك |
| Derived state | قيمة تُحسب من state موجودة — لا تُخزَّن |
| Functional update | `setCart((prev) => addToCart(prev, p, 1))` |
| Context / `useContext` | مشاركة بيانات عبر شجرة components |
| `useEffect` | مزامنة مع نظام خارجي (مثل `localStorage`) — ليس لحساب القيم |
| Client-side validation | تجربة مستخدم فقط — **ليست أماناً** |

## 4. Practical Example

بحث بلا state زائدة — النتيجة مشتقة:

```tsx
"use client";
const [query, setQuery] = useState("");
const visible = searchProducts(products, query); // دالتك من اليوم 2

return (
  <>
    <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ابحث…" />
    <ProductGrid products={visible} />
  </>
);
```

لاحظ: `addToCart` و `searchProducts` التي كتبتها في المرحلة 1 تُستخدم كما هي، لأنها pure ولا تعدّل الأصل. هذا سبب إصرارنا على الـ immutability.

## 5. Guided Exercise

1. أضف البحث إلى الصفحة الرئيسية كما في المثال، وادمجه مع فلتر التصنيف (الاثنان معاً).
2. أنشئ `web/components/CartProvider.tsx`:
   - أنا أعطيك الهيكل: `createContext`، component باسم `CartProvider` يحمل `useState<CartItem[]>`، و hook باسم `useCart()`.
   - **أنت** تكتب الدوال المعروضة: `add`, `remove`, `setQty`, `clear` و القيمة المشتقة `totalBaisa` — باستخدام دوال `cart.ts`.
3. ضع `CartProvider` في `app/layout.tsx` حول `children`.
4. زر «أضف للسلة» في `ProductCard` + عدّاد في الـ header.

## 6. Independent Challenge (بلا حل)

1. **صفحة السلة** `app/cart/page.tsx`: جدول العناصر، `QuantityPicker` لكل عنصر، حذف، والإجمالي. وحالة السلة الفارغة.
2. **حفظ السلة:** تبقى بعد تحديث الصفحة باستخدام `localStorage`. انتبه لمشكلتين وحُلَّهما:
   - `localStorage` غير موجود على الخادم.
   - تحذير *hydration mismatch* إذا اختلف أول render بين الخادم والمتصفح. (اقرأ الرسالة جيداً، ثم اسألني عن المفهوم لا عن الحل.)
3. **نموذج بيانات العميل** (الاسم، الهاتف، العنوان) داخل صفحة السلة مع رسائل خطأ تحت كل حقل: الاسم ≥ 3 أحرف، الهاتف العماني 8 أرقام. زر الإرسال يطبع الكائن في Console فقط الآن.

## 7. Testing

- [ ] أضف منتجاً من الرئيسية → العدّاد يزيد → صفحة السلة تعرضه.
- [ ] حدّث الصفحة → السلة باقية، وبلا أخطاء hydration في Console.
- [ ] لا يمكن إرسال النموذج ببيانات خاطئة، والرسائل واضحة بالعربية.
- [ ] افتح DevTools → Application → Local Storage، عدّل الكمية يدوياً إلى `-5` ثم حدّث: ماذا يحدث؟ (سجّل الملاحظة؛ سنعالجها أمنياً يوم 20.)

## 8. Deliverable

بحث + سلة كاملة + نموذج عميل (بلا خادم بعد).

## 9. Self Assessment

1. متى نستخدم `useEffect` ومتى **لا** نستخدمه؟
2. لماذا validation في المتصفح لا يكفي؟
3. لماذا نستخدم `setCart((prev) => ...)` بدل `setCart(addToCart(cart, ...))`؟
4. أين وضعتَ state السلة ولماذا هناك؟

<details><summary>الإجابات المختصرة</summary>

1. نستخدمه للمزامنة مع شيء خارج React (storage، اشتراك، timer). لا نستخدمه لحساب قيمة من state/props.
2. لأن المستخدم يستطيع تجاوز المتصفح وإرسال الطلب مباشرة (curl) أو تعديل الكود.
3. لضمان العمل على أحدث قيمة عند تتابع تحديثات سريعة.
4. في provider أعلى الشجرة لأن الـ header وصفحة المنتجات وصفحة السلة تحتاجها كلها.
</details>

## Business Link

السلة التي لا تضيع عند تحديث الصفحة، ورسائل الخطأ الواضحة بالعربية — هذه «تفاصيل» ترفع نسبة إتمام الطلبات. عندما تعرض عملك على عميل، أرِه هذه التفاصيل بالذات؛ هي الفرق المرئي بين عمل هاوٍ ومحترف.

## المراجع الرسمية

- React — Managing State: https://react.dev/learn/managing-state
- React — You Might Not Need an Effect: https://react.dev/learn/you-might-not-need-an-effect
