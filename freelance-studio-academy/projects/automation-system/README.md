# Automation System — مواصفات نظام أتمتة الطلبات

> **مواصفات لا تنفيذ.** أنت تبني الـ workflows في n8n عبر الأيام 13–18 و 22.
> **نقطة البداية المسجلة:** workflow بعقدتين ومسارين مختبَرين — لا أكثر. يُوثَّق في اليوم 13 ونكمل منه.

## الغرض

نظام حقيقي (لا محاكاة) يستقبل أحداث الطلبات، يتحقق منها، يحفظ، يُشعر، يحدّث الحالة، ويتعامل مع الفشل والتكرار — باستخدام خدمات مجانية قدر الإمكان.

## المتطلبات

| # | المتطلب | اليوم | معيار القبول |
|---|---------|------|---------------|
| R1 | استقبال طلب جديد | 14 | Webhook `POST /order-events` يرد بكود ومحتوى نتحكم بهما |
| R2 | التحقق من البيانات | 15 | غير الصالح يُرفض بـ `400` وقائمة أخطاء بكل الحقول الخاطئة |
| R3 | حفظ الطلب | 16 | الطلب الخارجي يُحفظ بعناصره وأسعار قاعدة البيانات |
| R4 | إرسال إشعار | 16 | رسالة Telegram حقيقية لكل طلب جديد وكل تغيير حالة |
| R5 | تحديث الحالة | 16 | `automation_state` و `notified_at` يعكسان ما حدث فعلاً |
| R6 | تسجيل الأخطاء | 17 | كل فشل له صف في `automation_logs` + تنبيه |
| R7 | التعامل مع فشل الاتصال | 17 | إعادة محاولة للأعطال المؤقتة + مهمة دورية للطلبات العالقة |
| R8 | منع التكرار (Idempotency) | 17 | الحدث المكرر — حتى المتزامن — يُعالَج مرة واحدة |
| R9 | المصادقة والتوقيع | 18, 22 | يُرفض غير الموقَّع، المعدَّل، والقديم |

## هيكل المجلد

```
automation-system/
├── README.md
├── workflows/                 ← ملفات JSON مُصدَّرة من n8n (بلا credentials)
│   ├── 00-starting-point.json
│   ├── 01-order-intake.json
│   ├── 02-error-handler.json
│   └── 03-stuck-orders-sweep.json
├── samples/                   ← أحداث تجريبية للاختبار بـ curl
└── docs/
    ├── current-state.md       (اليوم 13)
    ├── failure-tests.md       (اليوم 17)
    └── e2e-results.md         (اليوم 18)
```

## عقد الحدث (Event Contract) — الإصدار 1

`POST <webhook-url>` · `Content-Type: application/json`

Headers المطلوبة:

| Header | من اليوم | الوصف |
|--------|----------|-------|
| `X-Webhook-Secret` | 18 | سر مشترك (يُستبدل بالتوقيع يوم 22) |
| `X-Timestamp` | 22 | Unix seconds |
| `X-Signature` | 22 | `HMAC-SHA256(secret, "<timestamp>.<raw body>")` بصيغة hex |

### `order.created`

```json
{
  "event_id": "uuid",
  "event_type": "order.created",
  "source": "website | external",
  "occurred_at": "ISO-8601",
  "order": {
    "id": "uuid (مطلوب عند website، غائب عند external)",
    "customer_name": "string ≥ 3",
    "customer_phone": "8 digits",
    "items": [{ "product_id": 1, "qty": 2 }],
    "total_baisa": 9000
  }
}
```

### `order.status_changed`

```json
{
  "event_id": "uuid",
  "event_type": "order.status_changed",
  "source": "website",
  "occurred_at": "ISO-8601",
  "order": { "id": "uuid", "previous_status": "pending", "new_status": "confirmed" }
}
```

### الردود

| الكود | المعنى | Body |
|-------|--------|------|
| `200` | عولج | `{ "received": true, "event_id": "...", "order_id": "..." }` |
| `200` | مكرر | `{ "received": true, "duplicate": true }` |
| `400` | بيانات غير صالحة | `{ "received": false, "errors": [{ "field": "...", "message": "..." }] }` |
| `401` | مصادقة/توقيع غير صالح | — |
| `404` | طلب `website` غير موجود | `{ "received": false, "error": "order not found" }` |
| `5xx` | عطل عندنا — المرسِل يعيد المحاولة | — |

قاعدة المرسِل: يعيد المحاولة عند `5xx` أو انقطاع الاتصال فقط، **بالـ `event_id` نفسه**.

## الـ Workflows

### 01 — Order Intake

```
Webhook (+auth) → Verify Signature → Validate Event ─invalid→ Respond 400
   → Normalize → Insert webhook_events ─duplicate→ Respond 200 duplicate
   → Switch(event_type)
        ├ order.created → If(source)
        │      ├ website  → Get order ─missing→ Respond 404
        │      └ external → Recalculate prices → Create order → Create items
        │   → Telegram → Update order (notified) → Mark event processed → Log → Respond 200
        └ order.status_changed → Get order → Telegram → Mark processed → Respond 200
```

### 02 — Error Handler

`Error Trigger → Log to automation_logs (error) → Mark order/event failed → Telegram alert`

يعمل فقط مع التنفيذات التلقائية (Production)، لا اليدوية.

### 03 — Stuck Orders Sweep

`Schedule Trigger (كل 10 دقائق) → Get orders (queued وأقدم من 5 دقائق) → Telegram → Update → Log`

## قرارات التصميم (تُشرح في الدروس)

| القرار | السبب |
|--------|-------|
| الطلب يُحفظ في المتجر **قبل** إرسال الحدث | البيع لا يعتمد على نظام ثانوي |
| منع التكرار بإدخال أولاً في جدول بمفتاح فريد | يتفادى race condition في «افحص ثم أدخل» |
| المكرر يُرد عليه بـ `200` | ليتوقف المرسِل عن الإعادة |
| `400` لا يشغّل Error Workflow | خطأ المرسِل ليس عطلاً عندنا |
| n8n يعيد حساب الأسعار | لا يثق بمن قبله |
| Secret key في credential داخل n8n فقط | يتجاوز RLS |
| ملفات الـ workflows في Git | نسخة احتياطية وتاريخ تغييرات |

## الخدمات والتكلفة

| الخدمة | الاستخدام | التكلفة في التدريب |
|--------|-----------|---------------------|
| n8n | المحرك | مجاني عند التشغيل المحلي |
| Supabase | قاعدة البيانات | الخطة المجانية |
| Telegram Bot API | الإشعارات | مجاني |

**حدود صادقة:**
- n8n المحلي لا يستقبل من الإنترنت. للإنتاج تلزم استضافة (اشتراك أو خادم) — تكلفة تُحمَّل على العميل وتُذكر في العرض.
- بحسب توثيق n8n، التشغيل عبر npm يتطلب Node بين 20.19 و 24.x، ودعم تثبيت npm ينتهي مع n8n 3.0 لصالح Docker. **تحقق** من التوثيق الحالي لإصدارك.
- WhatsApp غير مستخدم: واجهته الرسمية للأعمال لها متطلبات وتكاليف. لا تَعِد به عميلاً قبل دراستها.
- هذا نظام تدريبي متين التصميم؛ التشغيل الإنتاجي المستمر (مراقبة، ترقيات، أحمال) خبرة تُكتسب لاحقاً.

## الأمان

- لا token ولا مفتاح داخل ملفات الـ workflows المُصدَّرة — افحص قبل كل commit.
- الـ webhook يرفض غير المصادَق قبل أي معالجة.
- رسائل Telegram لا تحتوي بيانات أكثر مما يلزم.
- السجلات لا تحتوي أسراراً.
