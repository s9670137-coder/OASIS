# اليوم 3 — Async/Await, Promises, HTTP, JSON

> **المرحلة:** 1 · **النوع:** 🟦 عادي · **الوقت:** 90 دقيقة · **المتطلب السابق:** اليوم 2

## 1. Learning Objective

- تجلب بيانات من API حقيقي بـ `fetch` و `async/await`.
- تعالج حالات الفشل (شبكة، status خاطئ، JSON غير صالح).
- تقرأ وتكتب طلب HTTP كاملاً: method, headers, body, status.

## 2. Simple Explanation

بعض العمليات تأخذ وقتاً (طلب شبكة، قراءة قاعدة بيانات). JavaScript لا ينتظر واقفاً؛ يعطيك **وعداً** (Promise) بأن النتيجة ستأتي، ويكمل عمله.

- `await` = «انتظر هذا الوعد هنا ثم أكمل».
- الوعد قد **ينجح** أو **يفشل**؛ والفشل يُلتقط بـ `try/catch`.

و **JSON** هو ببساطة الشكل النصي الذي تنتقل به الكائنات عبر الشبكة.

## 3. Technical Explanation

| المصطلح | ملاحظة |
|---------|--------|
| Promise | حالاته: pending → fulfilled / rejected |
| `async` function | دالة تعيد Promise دائماً |
| `await` | يعمل داخل `async` (أو في أعلى ملف ES module) |
| `try / catch` | التقاط الأخطاء |
| `Promise.all([...])` | تشغيل عدة طلبات بالتوازي |
| `GET` / `POST` / `PATCH` / `DELETE` | قراءة / إنشاء / تعديل جزئي / حذف |
| Headers | بيانات وصفية؛ أهمها `Content-Type: application/json` و `Authorization` |
| Body | محتوى الطلب (في POST/PATCH) |
| Status Codes | `2xx` نجاح · `4xx` خطأ من الطالب · `5xx` خطأ من الخادم |
| `JSON.stringify` / `JSON.parse` | كائن → نص / نص → كائن |
| Query String | `?q=phone&limit=5` |

أكواد ستراها كثيراً: `200 OK`، `201 Created`، `400 Bad Request`، `401 Unauthorized` (لست مسجلاً)، `403 Forbidden` (مسجل لكن غير مسموح)، `404`، `409 Conflict`، `429 Too Many Requests`، `500`.

**فخ شهير:** `fetch` **لا يرمي خطأ** عند `404` أو `500`؛ يرمي فقط عند فشل الشبكة. يجب فحص `response.ok` يدوياً.

## 4. Practical Example

```js
async function getProducts() {
  const res = await fetch("https://dummyjson.com/products?limit=5");
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  return data.products;
}
```

> نستخدم DummyJSON كـ API تجريبي عام. إن لم يكن متاحاً، البديل: `https://jsonplaceholder.typicode.com/posts`. (تحقق من شكل الـ response في تبويب Network قبل الاعتماد عليه — هذه عادة مهنية.)

إرسال بيانات:

```js
const res = await fetch(url, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ title: "Test" }),
});
```

## 5. Guided Exercise

في `exercises/phase-01-order-engine/` أنشئ `api.js`:

1. اكتب `getProducts()` كما في المثال، ثم اطبع الاسم والسعر فقط لكل منتج (استخدم `map` من أمس).
2. جرّب عمداً رابطاً خاطئاً (`/productz`) ولاحظ: هل دخل الكود إلى `catch`؟ لماذا/لماذا لا؟
3. افصل Wi-Fi وشغّل مرة أخرى. ما الفرق في الخطأ؟
4. نفّذ الطلب نفسه من Terminal:
   ```bash
   curl -i "https://dummyjson.com/products/1"
   ```
   وحدّد لي في المخرجات: status line، الـ headers، الـ body.

`curl` سيكون أداتك الأساسية لاختبار الـ webhooks في المرحلة 3.

## 6. Independent Challenge (بلا حل)

اكتب في `api.js`:

1. `searchRemoteProducts(query)` → يستخدم مسار البحث في الـ API (اقرأ توثيق الـ API لتعرف المسار وشكل الـ query). يعيد مصفوفة.
2. `getProductsByIds(ids)` → يجلب عدة منتجات **بالتوازي** ويعيدها. إذا فشل أحدها، يعيد الباقي مع قائمة بالـ ids الفاشلة (ابحث عن `Promise.allSettled`).
3. `safeFetchJson(url, options)` → دالة عامة تعيد دائماً `{ ok, status, data, error }` ولا ترمي أبداً. أعد كتابة الدالتين السابقتين فوقها.

## 7. Testing

- [ ] رابط صحيح → `ok: true` والبيانات موجودة.
- [ ] رابط 404 → `ok: false, status: 404` بلا crash.
- [ ] بلا إنترنت → `ok: false` ورسالة خطأ مفهومة.
- [ ] `getProductsByIds([1, 2, 999999])` → منتجان + id فاشل واحد.

## 8. Deliverable

`api.js` بالدوال الثلاث + لقطة لمخرجات `curl -i` مشروحة بثلاثة أسطر.

## 9. Self Assessment

1. ما الفرق بين `401` و `403`؟
2. لماذا نحتاج `await res.json()` — أي لماذا هي async أيضاً؟
3. متى يدخل `fetch` إلى `catch` ومتى لا يدخل؟
4. طلبان مستقلان كلٌّ منهما ثانية: كم يستغرقان مع `await` متتاليتين؟ ومع `Promise.all`؟
5. ما الـ header الذي يخبر الخادم أن الـ body بصيغة JSON؟

<details><summary>الإجابات المختصرة</summary>

1. `401` غير مُصادَق (من أنت؟)؛ `403` مُصادَق لكن بلا صلاحية.
2. لأن الـ body يصل على دفعات ويُقرأ ويُحلَّل بعد وصول الـ headers.
3. يدخل عند فشل الشبكة أو إلغاء الطلب؛ لا يدخل عند 4xx/5xx.
4. ≈ ثانيتان؛ ≈ ثانية.
5. `Content-Type: application/json`.
</details>

## Business Link

كل «ربط» يطلبه عميل — بوابة دفع، شركة شحن، WhatsApp — هو في النهاية طلب HTTP ببيانات JSON. من يفهم الأكواد والـ headers يستطيع قراءة توثيق أي API وربطه، وهذه خدمة تُباع وحدها («API Integration»).

## المراجع الرسمية

- MDN — Using the Fetch API: https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch
- MDN — HTTP response status codes: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status
