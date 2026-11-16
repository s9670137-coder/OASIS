# اليوم 15 — Validation, IF / Switch, Data Transformation

> **المرحلة:** 3 · **النوع:** 🟦 عادي · **الوقت:** 90 دقيقة · **المتطلب السابق:** اليوم 14

## 1. Learning Objective

- تتحقق من بيانات الطلب الوارد وترفض غير الصالح بـ `400` ورسالة مفيدة.
- تفرّع المسار بـ IF (شرط واحد) و Switch (عدة مسارات).
- تعيد تشكيل البيانات إلى الشكل الذي تحتاجه العقد التالية.

## 2. Simple Explanation

الـ webhook باب مفتوح على الإنترنت: أي شخص يستطيع إرسال أي شيء. لذلك أول ما يفعله الـ workflow هو الوقوف عند الباب: **هل هذا طلب صالح؟**

- **Validation:** هل البيانات كاملة وبالشكل والقيم المتوقعة؟
- **IF:** طريقان — true / false.
- **Switch:** عدة طرق حسب قيمة (مثل `event_type` أو `source`).
- **Transformation:** تنظيف وإعادة تسمية وحساب، لتصبح البيانات جاهزة للحفظ.

لاحظ التكرار المقصود: كتبتَ `validateCart` يوم 2 بـ JavaScript. اليوم تكتب القواعد نفسها داخل n8n. القاعدة المهنية: **كل نظام يتحقق من مدخلاته بنفسه ولا يثق بمن قبله.**

## 3. Technical Explanation

| المصطلح | ملاحظة |
|---------|--------|
| If node | شروط → مخرجان: true / false |
| Switch node | قواعد متعددة → مخرج لكل قاعدة + مخرج احتياطي (fallback) |
| Edit Fields (Set) node | إنشاء/تعديل حقول؛ خيار إبقاء الحقول المحددة فقط |
| Code node | JavaScript حر — وضعان: Run Once for All Items / Run Once for Each Item |
| `$input.first().json` / `$input.all()` | قراءة المدخلات داخل Code node |
| `$('Node Name').item.json` | قراءة مخرجات عقدة سابقة بالاسم |
| Schema validation | التحقق من الشكل: الحقول المطلوبة وأنواعها |
| Business validation | التحقق من المعنى: الكمية > 0، المنتج موجود |
| Fail fast | ارفض مبكراً قبل أي عمل مكلف |
| Normalization | توحيد الصيغة: حذف المسافات، توحيد رقم الهاتف |

**متى Code node ومتى العقد الجاهزة؟** شرط أو شرطان ← If. قواعد كثيرة مترابطة تعيد قائمة أخطاء ← Code node واحدة أوضح من عشر عقد If. اختر الأوضح لمن سيصون الـ workflow بعدك.

## 4. Practical Example

بداية Code node للتحقق (وضع *Run Once for All Items*):

```js
const body = $input.first().json.body ?? {};
const errors = [];

if (typeof body.event_id !== "string" || body.event_id.length < 10) {
  errors.push("event_id is required");
}
if (!["order.created", "order.status_changed"].includes(body.event_type)) {
  errors.push("unsupported event_type");
}
// ... بقية القواعد عليك

return [{ json: { valid: errors.length === 0, errors, event: body } }];
```

ثم **If**: `{{ $json.valid }}` is true ← المسار الطبيعي؛ false ← Respond to Webhook بـ `400`:

```json
{ "received": false, "errors": ["..."] }
```

## 5. Guided Exercise

في workflow `Order Intake`:

1. بعد الـ Webhook أضف Code node باسم `Validate Event` وابدأ من المثال.
2. **أنت** تكمل القواعد — اكتب قائمتها أولاً بالعربية ثم حوّلها كوداً:
   - `source` إما `website` أو `external`.
   - `order.customer_name` ≥ 3 أحرف بعد إزالة المسافات.
   - `order.customer_phone` 8 أرقام.
   - `order.items` مصفوفة غير فارغة؛ كل عنصر `product_id` عدد صحيح موجب و `qty` بين 1 و 99.
   - إذا `source = website` فـ `order.id` مطلوب.
3. أضف **If** ثم فرع الرفض (Respond 400).
4. في فرع القبول أضف **Edit Fields** باسم `Normalize`: حقول مسطّحة جاهزة للحفظ (`event_id`, `event_type`, `source`, `order_id`, `customer_name` بعد trim, `customer_phone`, `items`, `total_baisa`) — وأبقِ هذه الحقول فقط.
5. أضف **Switch** على `event_type`: مخرج `order.created` (نكمل فيه)، ومخرج `order.status_changed` (فارغ الآن)، و fallback يرد `400`.

## 6. Independent Challenge (بلا حل)

1. **لا تثق بالإجمالي:** الحدث يحمل `total_baisa`. أضف خطوات تجلب أسعار المنتجات الحقيقية — من Supabase REST عبر HTTP Request (مسموح للـ Publishable key بقراءة المنتجات المفعّلة حسب سياساتك) — وتعيد حساب الإجمالي. إن اختلف عن المُرسَل: ما القرار الصحيح؟ رفض؟ أم قبول مع وسم للمراجعة؟ **برّر اختيارك كتابةً** ثم نفّذه.
2. أضف فرعاً داخل مسار `order.created`: **If** على `source` — `website` أم `external` (سنملأ الفرعين غداً؛ اليوم ضع في كل فرع Edit Fields يضيف حقل `route` للتأكد من صحة التوجيه).
3. اجعل رسائل الأخطاء صالحة للعرض على إنسان: مصفوفة كائنات `{ field, message }`.

## 7. Testing

أرسل كل ملفات `samples/` وسجّل:

| العينة | المتوقع |
|--------|---------|
| صالحة website | 200، `route = website` |
| صالحة external | 200، `route = external` |
| بلا هاتف | 400 + خطأ يسمّي الحقل |
| items فارغة | 400 |
| `event_type` غير معروف | 400 |
| إجمالي مزوّر | حسب قرارك — موثَّقاً |
| نص ليس JSON | لا ينهار الـ workflow (صِف ما يحدث) |

- [ ] عينة فيها **ثلاثة** أخطاء تعيد الأخطاء الثلاثة معاً.

## 8. Deliverable

`Order Intake` بمرحلة تحقق وتفريع كاملة، مُصدَّر إلى `workflows/01-order-intake.json` (نسخة محدّثة، commit جديد).

## 9. Self Assessment

1. المتجر يتحقق من البيانات قبل الإرسال. لماذا نتحقق ثانية في n8n؟
2. متى تختار Switch بدل If؟
3. لماذا نرفض بـ `400` وليس `500`؟
4. ما فائدة عقدة Normalize قبل الحفظ؟

<details><summary>الإجابات المختصرة</summary>

1. لأن الـ webhook عنوان عام قد يصله طلب من غير المتجر، ولأن كل نظام مسؤول عن مدخلاته.
2. عند وجود أكثر من مسارين حسب قيمة واحدة.
3. لأن الخطأ في بيانات المرسِل؛ `500` تعني عطلاً عندنا وتدفع المرسِل لإعادة المحاولة بلا فائدة.
4. شكل واحد ثابت للبيانات تعتمد عليه كل العقد التالية مهما اختلف المصدر.
</details>

## Business Link

«تنظيف البيانات عند الدخول» يحل مشكلة يشتكي منها كل صاحب متجر: أرقام هواتف ناقصة، طلبات بلا عنوان، كميات غير منطقية. تستطيع قياس القيمة للعميل: «كم طلباً في الشهر تتواصلون فيه مع الزبون لتصحيح بياناته؟».

## المراجع الرسمية

- n8n Docs — Flow logic (If / Switch / Merge): https://docs.n8n.io/flow-logic/
- n8n Docs — Code node: https://docs.n8n.io/code/code-node/
