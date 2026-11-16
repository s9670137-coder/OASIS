# اليوم 18 — ربط المتجر بالأتمتة + اختبار End-to-End + اختبار المرحلة 3

> **المرحلة:** 3 · **النوع:** 🟦 عادي · **الوقت:** 90 دقيقة · **المتطلب السابق:** اليوم 17

## 1. Learning Objective

- تجعل المتجر (Next.js) يرسل الأحداث إلى n8n تلقائياً عند إنشاء طلب وعند تغيير حالته.
- تضمن أن تعطل n8n **لا يُفشل** طلب العميل.
- تحمي الـ webhook بمصادقة أولية.
- تثبت عمل النظام كاملاً بستة سيناريوهات.

## 2. Simple Explanation

حتى الآن كنت تلعب دور المتجر بـ `curl`. اليوم يصبح المتجر الحقيقي هو المرسِل.

قرار التصميم الأهم اليوم: **الطلب أهم من الإشعار.** إذا كان n8n متوقفاً، يجب أن يُحفظ طلب العميل وتظهر له صفحة النجاح، ويُلتقط الإشعار لاحقاً عبر الـ Sweep. لا نربط نجاح البيع بنجاح نظام ثانوي.

```
placeOrder():
  1) احفظ الطلب (automation_state = 'queued')     ← حرج: إن فشل، يفشل كل شيء
  2) أرسل الحدث إلى n8n (مهلة قصيرة، داخل try/catch) ← غير حرج: إن فشل، سجّل وأكمل
  3) أعد النجاح للعميل
```

## 3. Technical Explanation

| المصطلح | ملاحظة |
|---------|--------|
| Server-only environment variable | متغير بلا بادئة `NEXT_PUBLIC_` — لا يصل المتصفح |
| `AbortSignal.timeout(ms)` | مهلة قصوى لطلب `fetch` |
| Graceful degradation | النظام يستمر بوظيفته الأساسية عند تعطل جزء ثانوي |
| Coupling | درجة اعتماد نظام على آخر — نريدها ضعيفة (loose) |
| Header Auth | مصادقة الـ Webhook بسرّ مشترك في header |
| `crypto.randomUUID()` | توليد `event_id` |
| End-to-End (E2E) test | اختبار المسار كاملاً من واجهة المستخدم إلى الأثر النهائي |

## 4. Practical Example

دالة الإرسال (الهيكل — أكمل ما يلزم):

```ts
// lib/automation.ts  — يُستورد من كود الخادم فقط
export async function sendOrderEvent(event: OrderEvent): Promise<boolean> {
  try {
    const res = await fetch(process.env.N8N_WEBHOOK_URL!, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Webhook-Secret": process.env.N8N_WEBHOOK_SECRET!,
      },
      body: JSON.stringify(event),
      signal: AbortSignal.timeout(3000),
    });
    return res.ok;
  } catch (err) {
    console.error("automation event failed", err);
    return false; // لا نرمي الخطأ: الطلب محفوظ والـ Sweep سيلتقطه
  }
}
```

## 5. Guided Exercise

1. **حماية الـ Webhook:** في عقدة Webhook اختر Authentication = Header Auth وأنشئ credential: الاسم `X-Webhook-Secret` والقيمة سلسلة عشوائية طويلة تولّدها أنت:
   ```bash
   openssl rand -hex 32
   ```
2. أضف إلى `web/.env.local` (بلا `NEXT_PUBLIC_`):
   ```
   N8N_WEBHOOK_URL=http://localhost:5678/webhook/order-events
   N8N_WEBHOOK_SECRET=...
   ```
   (استخدم Production URL الفعلي كما يظهر في عقدتك.)
3. أنشئ `lib/automation.ts`: عرّف النوع `OrderEvent` مطابقاً لعقد الحدث (اليوم 14)، ثم الدالة من المثال.
4. في `placeOrder` بعد نجاح الحفظ: ابنِ الحدث (`source: "website"`, `event_id` جديد) واستدعِ `sendOrderEvent`.
5. اطلب من المتجر وراقب: Terminal، ثم Executions في n8n، ثم هاتفك.

## 6. Independent Challenge (بلا حل)

1. **حدث تغيير الحالة:** عند تغيير المدير لحالة طلب في لوحة الإدارة، أرسل `order.status_changed` ليصل إشعار Telegram المناسب (المسار الذي بنيته يوم 16).
2. **أثبت الفصل (decoupling):** أوقف n8n كلياً ثم اطلب من المتجر. يجب أن ينجح الطلب خلال ≤ 4 ثوانٍ، ثم بعد تشغيل n8n يلتقطه الـ Sweep. وثّق بالأوقات.
3. **عرض حالة الأتمتة للمدير:** في `/admin/orders` أضف عموداً يعرض `automation_state` بشارة ملونة، وصفحة `/admin/automation` تعرض آخر 20 صفاً من `automation_logs`.
4. **اختبار المصادقة:** أرسل بـ `curl` بلا الـ header، ثم بقيمة خاطئة. ما الكود العائد؟ هل سُجّل تنفيذ؟
5. **فكّر كمهاجم (تمهيد لليوم 22):** السر المشترك يُرسل كما هو في كل طلب. اذكر حالتين يمكن أن يُكشف فيهما، وما الذي لا يحميه هذا الأسلوب أصلاً (تلميح: هل يثبت أن محتوى الطلب لم يتغير؟).

## 7. Testing — سيناريوهات E2E الستة (بوابة G3)

سجّلها في `projects/automation-system/docs/e2e-results.md` مع لقطة أو معرّف تنفيذ لكل واحد:

| # | السيناريو | الأثر المتوقع |
|---|-----------|----------------|
| 1 | عميل يطلب من المتجر | صف في `orders` + إشعار Telegram + `automation_state = notified` + صف `webhook_events = processed` |
| 2 | طلب خارجي عبر curl (`external`) | يُنشأ الطلب بعناصره + إشعار + يظهر في لوحة الإدارة |
| 3 | الحدث نفسه مرتين | إشعار واحد فقط |
| 4 | بيانات غير صالحة | `400`، لا شيء في `orders` |
| 5 | n8n متوقف أثناء الطلب | الطلب ينجح للعميل؛ يُشعَر به بعد عودة n8n |
| 6 | فشل دائم في الإشعار | سجل error + تنبيه + `failed` ظاهر في لوحة الإدارة |

## 8. Deliverable

- نظام أتمتة مرتبط فعلياً بالمتجر.
- `e2e-results.md`.
- كل الـ workflows مُصدَّرة في `projects/automation-system/workflows/` (تحقق أنها بلا أسرار).
- **اختبار المرحلة 3:** `assessments/phase-03-test.md`.
- `git tag v0.2-automation`.

## 9. Self Assessment

1. لماذا لا ننتظر نجاح n8n قبل تأكيد الطلب للعميل؟
2. لماذا `N8N_WEBHOOK_SECRET` بلا `NEXT_PUBLIC_`؟ وماذا يحدث لو أضفتها؟
3. ما وظيفة المهلة (timeout) في `sendOrderEvent`؟
4. Header Auth: ماذا يثبت وماذا لا يثبت؟

<details><summary>الإجابات المختصرة</summary>

1. لأن الإشعار وظيفة ثانوية؛ تعطلها لا يجوز أن يمنع البيع (graceful degradation).
2. لأنها سر خادم؛ البادئة تضمّنها في كود المتصفح فيراها أي زائر.
3. منع تعليق طلب العميل إذا كان n8n بطيئاً أو لا يستجيب.
4. يثبت أن المرسِل يعرف السر؛ لا يثبت سلامة المحتوى ولا يمنع إعادة إرسال طلب ملتقَط (replay).
</details>

## حدود صادقة لهذه المرحلة

- n8n يعمل **محلياً** (إن اخترت ذلك). عند نشر المتجر على Vercel يوم 23 لن يصل إلى `localhost`. الخيارات (tunnel مؤقت للعرض، n8n Cloud، أو خادم) نناقشها يومها مع تكلفتها. لمشروع عميل حقيقي، استضافة n8n **بند تكلفة** يُذكر في العرض.
- بنيتَ نظاماً واحداً مع توجيه. هذا يعطيك أساساً صلباً، لا خبرة تشغيل إنتاجي. قُلها للعملاء الأوائل بصيغة مناسبة: ابدأ بمشاريع أتمتة صغيرة ذات مخاطر منخفضة.

## Business Link

لديك الآن عرض حيّ يُقنع في دقيقتين: تطلب من المتجر أمام العميل ← يهتز هاتفه بالإشعار ← تفتح لوحة الإدارة فتجد الطلب ← تغيّر الحالة فيصله إشعار ثانٍ. ثم توقف n8n وتريه أن الطلب لم يضع. **سجّل هذا العرض فيديو (شاشة + هاتف)؛ سيكون أهم مادة في الـ Portfolio.**

## المراجع الرسمية

- Next.js — Environment Variables: https://nextjs.org/docs/app/guides/environment-variables
- n8n Docs — Webhook node (Authentication): https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.webhook/
