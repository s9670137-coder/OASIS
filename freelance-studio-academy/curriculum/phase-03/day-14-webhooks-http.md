# اليوم 14 — Webhooks و HTTP في n8n

> **المرحلة:** 3 · **النوع:** 🟦 عادي · **الوقت:** 75 دقيقة · **المتطلب السابق:** اليوم 13

## 1. Learning Objective

- تنشئ Webhook يستقبل `POST` ببيانات طلب ويرد برد تتحكم أنت في محتواه وكوده.
- تختبر الـ webhook بـ `curl` بكل الحالات.
- تستدعي API خارجياً من n8n بعقدة HTTP Request.
- تقرأ بيانات الطلب الوارد عبر expressions.

## 2. Simple Explanation

- **API عادي:** أنت تسأل النظام «هل من جديد؟» (pull).
- **Webhook:** النظام يخبرك فور حدوث الشيء (push). هو عنوان URL تعطيه لنظام آخر ليرسل إليه `POST` عند كل حدث.

في مشروعنا: المتجر (Next.js) يرسل `POST` إلى webhook في n8n عند كل طلب جديد.

والاتجاه المعاكس — n8n يطلب من نظام آخر — عبر عقدة **HTTP Request**؛ وهي `fetch` نفسها التي تعلمتها يوم 3، بواجهة مرئية.

## 3. Technical Explanation

| المصطلح | ملاحظة |
|---------|--------|
| Webhook node | trigger يولّد URL؛ تحدد له HTTP Method و Path |
| Path | الجزء الأخير من العنوان — سمِّه بوضوح: `order-events` |
| Respond: Immediately | يرد فوراً قبل انتهاء المعالجة |
| Respond: When Last Node Finishes | يرد بناتج آخر عقدة |
| Respond: Using 'Respond to Webhook' Node | أنت تحدد الرد وكوده في عقدة مستقلة — **اختيارنا** |
| Respond to Webhook node | تحدد الـ body والـ status code |
| `$json.body` / `.headers` / `.query` | مكان بيانات الطلب الوارد في مخرجات الـ Webhook |
| HTTP Request node | طلب صادر: Method, URL, Headers, Query, Body, Authentication |
| Pin data | تثبيت بيانات تجريبية على عقدة لتطوير ما بعدها دون إعادة الإرسال |
| Sync vs Async processing | رد بعد اكتمال العمل / رد فوري ثم معالجة |

**عقد الحدث (Event Contract)** — نعتمده من الآن لكل النظام:

```json
{
  "event_id": "8f14e45f-ceea-4c7b-9a1e-000000000001",
  "event_type": "order.created",
  "source": "website",
  "occurred_at": "2026-11-20T10:15:00Z",
  "order": {
    "id": "uuid-or-null",
    "customer_name": "عميل تجريبي",
    "customer_phone": "91234567",
    "items": [{ "product_id": 1, "qty": 2 }],
    "total_baisa": 9000
  }
}
```

- `event_id`: معرّف فريد لكل حدث — أساس منع التكرار (اليوم 17).
- `source`: `website` (الطلب محفوظ مسبقاً وله `id`) أو `external` (قناة خارجية؛ n8n يحفظه).

## 4. Practical Example

إرسال حدث تجريبي:

```bash
curl -i -X POST "<TEST_URL>" \
  -H "Content-Type: application/json" \
  -d @projects/automation-system/samples/order-created-website.json
```

وفي عقدة لاحقة تقرأ اسم العميل هكذا:

```
{{ $json.body.order.customer_name }}
```

## 5. Guided Exercise

أنشئ workflow جديداً باسم `Order Intake` (واترك workflow البداية كما هو للمرجع):

1. **Webhook node:** Method = `POST`، Path = `order-events`، Respond = `Using 'Respond to Webhook' Node`.
2. أنشئ `projects/automation-system/samples/order-created-website.json` من عقد الحدث أعلاه.
3. اضغط **Listen for test event** ثم أرسل بـ `curl`. تأمل مخرجات العقدة: أين الـ body؟ أين الـ headers؟
4. أضف **Respond to Webhook:** Response Code = `200`، والـ body JSON فيه `received: true` و `event_id` المأخوذ من الطلب عبر expression.
5. أعد الإرسال وتأكد أن `curl -i` يعرض `200` والـ body المتوقع.
6. **Pin** بيانات الـ Webhook حتى لا تحتاج إعادة الإرسال أثناء بناء ما بعده.
7. **HTTP Request (طلب صادر):** أضف مؤقتاً عقدة `GET https://dummyjson.com/products/1` بعد الـ Webhook وشاهد الناتج — ثم استبدل الرقم بـ expression يأخذ `product_id` من أول عنصر في الطلب.

## 6. Independent Challenge (بلا حل)

1. أنشئ ملفات عينات إضافية في `samples/`:
   - `order-created-external.json` (بلا `order.id`).
   - `invalid-missing-phone.json`.
   - `invalid-empty-items.json`.
   - `invalid-not-json.txt`.
2. أرسل كل عينة وسجّل في جدول: ما الـ status الذي عاد؟ ما الذي **يجب** أن يعود؟ (الفرق هو عمل الغد.)
3. جرّب إرسال `GET` إلى الـ webhook نفسه. ماذا يحدث ولماذا؟
4. انشر الـ workflow وأرسل إلى **Production URL**. أين تجد بيانات هذا التنفيذ الآن؟
5. سؤال تصميم — أجب كتابةً: متجر يرسل الطلب وينتظر الرد. إذا استغرق workflow 20 ثانية (إشعارات وغيرها) فما المشكلة؟ وما البديلان الممكنان؟

## 7. Testing

- [ ] `curl -i` للعينة الصالحة يعيد `200` مع `event_id` الصحيح.
- [ ] تنفيذ Production يظهر في Executions.
- [ ] تستطيع الإشارة إلى مكان الـ header `content-type` في مخرجات الـ Webhook.
- [ ] جدول نتائج العينات الخمس مكتمل.

## 8. Deliverable

Workflow `Order Intake` (webhook + رد) مُصدَّر إلى `workflows/01-order-intake.json` + مجلد `samples/`.

## 9. Self Assessment

1. ما الفرق بين webhook و polling؟
2. لماذا اخترنا `Using 'Respond to Webhook' Node` بدل `Immediately`؟
3. أرسلتَ إلى Production URL وجاء 404. اذكر سببين محتملين.
4. لماذا يحتوي الحدث `event_id` مستقلاً عن `order.id`؟

<details><summary>الإجابات المختصرة</summary>

1. webhook: المصدر يدفع الحدث فور وقوعه؛ polling: نسأل دورياً.
2. لنتحكم في كود الرد ومحتواه حسب نتيجة المعالجة (200 / 400 / مكرر).
3. الـ workflow غير منشور؛ الـ path أو الـ method خاطئ.
4. لأن الطلب الواحد تصدر عنه أحداث عدة (إنشاء، تغيير حالة)، ولأن الحدث نفسه قد يُرسَل مرتين ونريد تمييز التكرار.
</details>

## Business Link

خدمة تُباع كما هي: **«استقبال الطلبات من أي قناة في مكان واحد»**. متجر صغير يستقبل طلبات من موقعه ومن نموذج على Instagram ومن WhatsApp؛ webhook واحد بعقد موحّد يجمعها في قاعدة بيانات واحدة. عقد الحدث الذي كتبته اليوم هو الوثيقة التي تسلّمها لأي طرف يريد الربط معك.

## المراجع الرسمية

- n8n Docs — Webhook node: https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.webhook/
- n8n Docs — HTTP Request node: https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.httprequest/
