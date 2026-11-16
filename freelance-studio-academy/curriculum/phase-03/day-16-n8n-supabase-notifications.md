# اليوم 16 — n8n ↔ Supabase + Notifications

> **المرحلة:** 3 · **النوع:** 🟦 عادي · **الوقت:** 90 دقيقة · **المتطلب السابق:** اليوم 15

## 1. Learning Objective

- تربط n8n بقاعدة بيانات Supabase بـ credential آمن.
- تحفظ طلباً خارجياً (order + items) وتجلب طلب موقع موجوداً.
- ترسل إشعاراً حقيقياً عبر Telegram.
- تحدّث حالة الأتمتة للطلب بعد الإشعار.

## 2. Simple Explanation

حتى الآن الـ workflow يستقبل ويتحقق ويرد، لكنه لا يُحدث أثراً. اليوم يصبح حقيقياً: يكتب في قاعدة البيانات ويرسل رسالة تصل هاتفك.

نقطة أمنية أساسية: n8n **خادم موثوق** — ليس متصفحاً. لذلك يستخدم **Secret key** الذي يتجاوز RLS. معنى ذلك:
- هذا المفتاح يعيش داخل Credential في n8n فقط. لا يُكتب في عقدة، ولا في ملف، ولا في رسالة لي.
- كل ما يكتبه n8n يتجاوز سياساتك؛ فمسؤولية التحقق (اليوم 15) تقع عليه كاملة.

## 3. Technical Explanation

| المصطلح | ملاحظة |
|---------|--------|
| Supabase node | عمليات على الصفوف: Create / Get / Get Many / Update / Delete |
| Supabase credential | Host (رابط المشروع) + Secret key |
| PostgREST | الـ REST API التلقائي لجداولك: `/rest/v1/<table>` — البديل عبر HTTP Request عند الحاجة |
| Loop over items | n8n ينفّذ العقدة مرة **لكل item** تلقائياً |
| Split Out node | تحويل مصفوفة داخل item واحد إلى عدة items |
| Telegram node | Send Message عبر Bot Token + Chat ID |
| Bot Token | سر يُنشأ من BotFather |
| Side effect ordering | ترتيب الآثار: ماذا لو نجح الحفظ وفشل الإشعار؟ |

> **تحقق:** أسماء العمليات في Supabase node قد تختلف قليلاً بين إصدارات n8n. إن لم تجد عملية تحتاجها (مثل Update بشرط معيّن)، البديل الموثق هو HTTP Request إلى PostgREST بـ `PATCH /rest/v1/orders?id=eq.<uuid>` مع الـ credential نفسه.

**تعديلات الـ schema لهذا اليوم** — migration جديد `005_automation.sql` تكتبه أنت:

```
orders:           + automation_state text default 'queued'  (queued | notified | failed)
                  + notified_at timestamptz
webhook_events:   event_id uuid PK, event_type, source, order_id,
                  status (received | processed | failed), received_at, processed_at
automation_logs:  id, workflow, execution_id, level (info | warn | error),
                  message, context jsonb, created_at
```

RLS على الجدولين الجديدين: مفعّل، **وبلا أي policy** للـ anon/authenticated (المدير يقرأ فقط). لماذا يستطيع n8n الكتابة مع ذلك؟

## 4. Practical Example

نص إشعار Telegram باستخدام expressions:

```
🛒 طلب جديد ({{ $json.source }})
العميل: {{ $json.customer_name }} — {{ $json.customer_phone }}
العناصر: {{ $json.items.length }}
الإجمالي: {{ ($json.total_baisa / 1000).toFixed(3) }} ر.ع
رقم الطلب: {{ $json.order_id }}
```

## 5. Guided Exercise

1. **Migration:** اكتب `005_automation.sql` وشغّله.
2. **Supabase credential في n8n:** Host + Secret key. انسخ المفتاح من لوحة Supabase مباشرة إلى n8n. **لا تلصقه في أي مكان آخر.**
3. **فرع `external`:**
   - Supabase → Create row في `orders` (`user_id` فارغ، `source = external`، `status = pending`).
   - Split Out على `items` ثم Supabase → Create row في `order_items` لكل عنصر، مع `order_id` من العقدة السابقة و `unit_price_baisa` من الأسعار التي جلبتها أمس.
4. **فرع `website`:** Supabase → Get row من `orders` بالـ `order_id`. If: إن لم يوجد ← مسار خطأ (`404` + سجل).
5. **إنشاء بوت Telegram (أنت تنفّذ):** راسل `@BotFather` ← `/newbot` ← احفظ الـ token في Credential جديد في n8n. أرسل رسالة للبوت من حسابك، ثم استخرج الـ Chat ID (عبر طلب `getUpdates` في Bot API — نفّذه بعقدة HTTP Request أو curl واقرأ الناتج).
6. بعد التقاء الفرعين: **Telegram → Send Message** بالنص أعلاه.

## 6. Independent Challenge (بلا حل)

1. **تحديث الحالة:** بعد نجاح الإشعار حدّث الطلب: `automation_state = notified` و `notified_at = الآن`. ثم Respond `200` برقم الطلب.
2. **سجل نجاح:** أضف صفاً في `automation_logs` بمستوى `info` يحوي `execution_id` (ابحث عن المتغير الذي يعطيك معرّف التنفيذ الحالي في n8n) ورقم الطلب.
3. **مسار `order.status_changed`:** املأ فرع الـ Switch الفارغ: حدث يحمل `order.id` و `new_status` ← رسالة Telegram مختلفة النص حسب الحالة (`confirmed` / `shipped` / `delivered` / `cancelled`). أي عقدة تختار لاختلاف النص: Switch أم expression واحد؟ جرّب وبرّر.
4. **سؤال تصميم — أجب كتابةً قبل الغد:** في فرع `external` تحفظ الطلب ثم العناصر واحداً واحداً. ماذا لو نجح الطلب وفشل العنصر الثالث؟ ما حالة قاعدة البيانات؟ اقترح حلّين.

## 7. Testing

- [ ] عينة `external` ← صف جديد في `orders` + عناصره بأسعار صحيحة + رسالة Telegram تصل هاتفك + `automation_state = notified`.
- [ ] عينة `website` بـ `order.id` حقيقي (طلب أنشأته من المتجر) ← إشعار + تحديث الحالة، **بلا** إنشاء طلب جديد.
- [ ] عينة `website` بـ id غير موجود ← `404` وبلا إشعار.
- [ ] صدّر الـ workflow وافتح ملف JSON: ابحث فيه عن الـ token والـ Secret key. يجب ألا تجدهما.
- [ ] من المتصفح (بالـ Publishable key) لا يمكن قراءة `automation_logs`.

## 8. Deliverable

Workflow يحفظ ويُشعر ويحدّث فعلياً + `005_automation.sql` + ملف الـ workflow المحدَّث.

## 9. Self Assessment

1. لماذا يستخدم n8n الـ Secret key بينما المتجر يستخدم الـ Publishable key؟
2. ما خطر الـ Secret key، وما إجراءاتك لحمايته؟
3. كم مرة تُنفَّذ عقدة Create row إذا دخلها 3 items؟
4. لماذا نحدّث `automation_state` **بعد** الإشعار لا قبله؟

<details><summary>الإجابات المختصرة</summary>

1. n8n خادم خلفي موثوق يحتاج الكتابة في جداول لا يُسمح للمستخدمين بها؛ المتجر يعمل باسم المستخدم ويخضع لـ RLS.
2. يتجاوز كل السياسات؛ يُحفظ في Credential فقط، لا يُشارَك ولا يدخل Git، ويُدوَّر عند الشك.
3. ثلاث مرات.
4. لتعكس الحالة ما حدث فعلاً؛ إن فشل الإشعار يبقى `queued` فيُعاد لاحقاً.
</details>

## Business Link

«إشعار فوري لصاحب المتجر عند كل طلب» من أكثر ما يطلبه أصحاب المتاجر الصغيرة، وتنفيذه لعميل جديد بعد أن بنيته مرة يأخذ ساعات قليلة. لاحظ أن Telegram هنا مجاني وحقيقي؛ WhatsApp Business API يحتاج حساباً معتمداً وتكلفة — اذكر ذلك للعميل بوضوح ولا تعد به دون التحقق من المتطلبات.

## المراجع الرسمية

- n8n Docs — Supabase node و credentials: https://docs.n8n.io/integrations/builtin/app-nodes/n8n-nodes-base.supabase/
- Telegram — Bots: An introduction for developers: https://core.telegram.org/bots
