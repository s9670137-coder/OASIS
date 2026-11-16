# اليوم 2 — JavaScript Core

> **المرحلة:** 1 · **النوع:** 🟦 عادي · **الوقت:** 90 دقيقة · **المتطلب السابق:** اليوم 1

## 0. تشخيص سريع (10 دقائق — قبل الشرح)

اكتب ناتج كل سطر **دون تشغيله**، ثم شغّله وقارن:

```js
const cart = [{ id: 1, price: 2.5, qty: 2 }, { id: 2, price: 10, qty: 1 }];
console.log(cart.map((i) => i.price * i.qty));
console.log(cart.filter((i) => i.qty > 1).length);
console.log(cart.find((i) => i.id === 3));
console.log(cart.reduce((sum, i) => sum + i.price * i.qty, 0));
const { price, ...rest } = cart[0];
console.log(rest);
const copy = cart; copy.push({ id: 3 }); console.log(cart.length);
```

- **5–6 صحيحة:** نتخطى الأقسام 2–4 ونذهب مباشرة إلى التحدي المستقل.
- **أقل:** نأخذ الدرس كاملاً. لا مشكلة في ذلك؛ هذا أساس كل ما بعده.

## 1. Learning Objective

تكتب دوال تعالج بيانات المنتجات والسلة باستخدام arrays و objects دون مساعدة.

## 2. Simple Explanation

90% من كود المتاجر هو: «عندي قائمة أشياء، أريد قائمة أخرى منها».
- أريد أسماء المنتجات فقط ← **تحويل** (`map`).
- أريد المنتجات المتوفرة فقط ← **تصفية** (`filter`).
- أريد منتجاً واحداً بعينه ← **بحث** (`find`).
- أريد رقماً واحداً من القائمة (المجموع) ← **تجميع** (`reduce`).

قادم من C++؟ الفرق الأهم: في JavaScript المصفوفات والكائنات تُمرَّر **بالمرجع** (reference)، ولا توجد أنواع ثابتة (سنضيفها غداً بـ TypeScript).

## 3. Technical Explanation

| المصطلح | ملاحظة |
|---------|--------|
| `const` / `let` | استخدم `const` دائماً، و`let` فقط إذا ستعيد الإسناد. لا تستخدم `var` |
| Arrow Function | `(a, b) => a + b` |
| Object / Property | `{ name: "X", price: 2 }` |
| Destructuring | `const { name, price } = product` |
| Spread | `{ ...product, price: 3 }` نسخة جديدة مع تعديل |
| Immutability | لا تعدّل الأصل؛ أنشئ نسخة — أساسي في React لاحقاً |
| Truthy / Falsy | `0`, `""`, `null`, `undefined`, `NaN` تُعامل كـ false |
| `===` | مقارنة صارمة — استخدمها دائماً بدل `==` |
| Optional chaining | `order?.customer?.name` |
| Nullish coalescing | `value ?? defaultValue` |
| ES Modules | `export` / `import` |

## 4. Practical Example

```js
const products = [
  { id: 1, name: "Desk Lamp", price: 4.5, stock: 12, category: "home" },
  { id: 2, name: "USB Hub", price: 6.0, stock: 0, category: "tech" },
];

// منتجات متوفرة، بصيغة مختصرة للعرض
const available = products
  .filter((p) => p.stock > 0)
  .map(({ id, name, price }) => ({ id, name, label: `${name} — ${price.toFixed(3)} OMR` }));
```

لاحظ: `toFixed(3)` لأن الريال العماني ثلاث خانات عشرية (بيسة). سنعود لمشكلة الكسور العشرية في اليوم 4.

## 5. Guided Exercise

أنشئ المجلد `exercises/phase-01-order-engine/` وبداخله:

```bash
npm init -y
```

ثم أضف `"type": "module"` في `package.json`، وأنشئ `products.js` و `cart.js`.

اكتب معي — أنا أعطيك التوقيع (signature) والوصف، **وأنت تكتب الجسم**:

1. `findProduct(products, id)` → يعيد المنتج أو `undefined`.
2. `filterByCategory(products, category)` → قائمة جديدة.
3. `searchProducts(products, query)` → بحث غير حساس لحالة الأحرف في `name`.

شغّل بـ `node cart.js` واطبع النتائج. أرسل لي الكود بعد كل دالة.

## 6. Independent Challenge (بلا حل)

في `cart.js` اكتب:

1. `addToCart(cart, product, qty)` → يعيد سلة **جديدة**. إذا كان المنتج موجوداً تزيد الكمية بدل تكراره. لا تعدّل `cart` الأصلية.
2. `removeFromCart(cart, productId)` → سلة جديدة.
3. `cartTotal(cart)` → الإجمالي.
4. `validateCart(cart, products)` → يعيد `{ ok: true }` أو `{ ok: false, errors: [...] }`؛ الأخطاء الممكنة: كمية ≤ 0، منتج غير موجود، الكمية أكبر من `stock`.

**شروط:** بلا حلقات `for` (استخدم دوال المصفوفات)، وبلا AI لكتابة الحل.

## 7. Testing

اكتب في أسفل الملف فحوصات يدوية بسيطة:

```js
console.assert(cartTotal([]) === 0, "empty cart should be 0");
```

- [ ] `addToCart` مرتين لنفس المنتج → عنصر واحد بكمية 2.
- [ ] السلة الأصلية لم تتغير بعد `addToCart` (اطبع طولها قبل وبعد).
- [ ] `validateCart` تلتقط الحالات الثلاث، وتعيد **كل** الأخطاء لا أولها فقط.

## 8. Deliverable

`products.js` + `cart.js` يعملان، مع 6 فحوصات `console.assert` على الأقل.

## 9. Self Assessment

1. ما الفرق بين `map` و `forEach`؟
2. لماذا `const copy = cart` ليست نسخة؟ وكيف تنشئ نسخة سطحية؟
3. ما ناتج `0 ?? 5` وما ناتج `0 || 5`؟ ومتى يهم الفرق في متجر؟
4. ماذا تعيد `find` إذا لم تجد شيئاً؟ وماذا تعيد `filter`؟

<details><summary>الإجابات المختصرة</summary>

1. `map` تعيد مصفوفة جديدة؛ `forEach` لا تعيد شيئاً.
2. لأنها مرجع لنفس المصفوفة؛ النسخة: `[...cart]`.
3. `0` ثم `5`. يهم عندما تكون القيمة `0` صالحة (مخزون 0، خصم 0).
4. `undefined`؛ مصفوفة فارغة `[]`.
</details>

## Business Link

دالة `validateCart` هي نواة «منع الطلبات الخاطئة» — مشكلة حقيقية عند المتاجر الصغيرة التي تستقبل طلبات على منتجات نفدت. ستعيد استخدام هذا المنطق نفسه في الخادم (اليوم 11) وفي n8n (اليوم 15).

## المراجع الرسمية

- MDN — JavaScript Guide: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide
- MDN — Array methods: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array
