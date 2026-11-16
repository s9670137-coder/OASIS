# تمارين المرحلة 1 — Web Foundations

## JavaScript (اليوم 2)

1. ⭐ `groupByCategory(products)` → كائن مفاتيحه التصنيفات وقيمه مصفوفات المنتجات.
2. ⭐ `sortProducts(products, by, direction)` حيث `by` إما `"price"` أو `"name"` — بلا تعديل المصفوفة الأصلية.
3. ⭐⭐ `applyDiscount(cart, rule)` حيث القاعدة: خصم 10% إذا تجاوز الإجمالي 20 ر.ع. أعد سلة جديدة مع حقل `discountBaisa`.
4. ⭐⭐ `lowStockReport(products, threshold)` → قائمة مرتبة تصاعدياً بالمخزون، بحقول `id`, `name`, `stock` فقط.
5. ⭐⭐⭐ `mergeCarts(cartA, cartB)` → سلة واحدة تُجمع فيها كميات المنتجات المتكررة، دون تجاوز المخزون (أعد قائمة بما قُصَّ).

## Async / HTTP (اليوم 3)

6. ⭐ دالة `delay(ms)` تعيد Promise. استخدمها لمحاكاة طلب بطيء.
7. ⭐⭐ `fetchWithTimeout(url, ms)` → تفشل برسالة واضحة إذا تجاوز الطلب المهلة. (ابحث عن `AbortSignal.timeout`.)
8. ⭐⭐ `retry(fn, times, waitMs)` → تعيد المحاولة عند الفشل. متى **لا** يجب أن تعيد المحاولة؟ طبّق ذلك.
9. ⭐⭐⭐ اجلب 10 منتجات بحيث لا يعمل أكثر من 3 طلبات في اللحظة نفسها.
10. ⭐ بـ `curl` فقط: أرسل `POST` بـ JSON إلى API تجريبي واقرأ الـ status والـ headers. اكتب الأمر وشرحه.

## TypeScript (اليوم 4)

11. ⭐ عرّف `Customer` و `Address` (العنوان اختياري)، واكتب `formatAddress(c: Customer): string` تتعامل مع غيابه.
12. ⭐⭐ `type Result<T> = { ok: true; data: T } | { ok: false; error: string }` — أعد كتابة `safeFetchJson` لتعيد `Result<T>`.
13. ⭐⭐ اجعل المترجم يرفض إنشاء `Order` بحالة `delivered` وليس فيها `deliveredAt`. (discriminated union على `status`.)
14. ⭐⭐⭐ `function assertNever(x: never): never` — استخدمها في `switch` على `OrderStatus` بحيث يفشل البناء إذا أُضيفت حالة جديدة ولم تُعالَج.
15. ⭐ حوّل ريالاً مكتوباً كنص (`"4.500"`) إلى بيسة بأمان: `parseOMR(input: string): number | null`.

## Git (اليوم 5)

16. ⭐ اعمل commit ثم عدّل رسالته قبل الـ push. ما الأمر؟ ولماذا لا تفعله بعد الـ push؟
17. ⭐⭐ ابدأ تعديلاً، ثم احتجتَ الانتقال لفرع آخر دون commit. استخدم `git stash` وعُد.
18. ⭐⭐ اعثر بـ `git log` على الـ commit الذي أضاف دالة `cartTotal`. (ابحث عن خيار `-S`.)
19. ⭐⭐⭐ أدخل خطأ في commit من خمسة، ثم استخدم `git bisect` لتحديده آلياً.

## تمرين دمج ⭐⭐⭐

20. **Order Engine v2:** أضف قاعدة «حد أدنى للطلب 2 ر.ع» وقاعدة «رسوم توصيل 1 ر.ع تسقط فوق 15 ر.ع». كل قاعدة دالة نقية مستقلة، و `createOrder` تركّبها. اكتب 6 فحوصات.
