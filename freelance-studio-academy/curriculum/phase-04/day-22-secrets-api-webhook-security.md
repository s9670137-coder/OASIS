# اليوم 22 — Environment Variables, API Security, Webhook Verification

> **المرحلة:** 4 · **النوع:** 🟦 عادي · **الوقت:** 90 دقيقة · **المتطلب السابق:** اليوم 21

## 1. Learning Objective

- تجرد كل أسرار المشروع وتتأكد أن لا شيء منها يصل المتصفح أو Git.
- تحمي Route Handlers: مصادقة، تحقق، وحدود.
- توقّع الـ webhooks بـ HMAC وتتحقق من التوقيع، وتمنع إعادة الإرسال (replay).

## 2. Simple Explanation

**الأسرار:** أي قيمة تمنح صلاحية (Secret key، توكن البوت، سر الـ webhook). لها ثلاث قواعد: لا تدخل الكود، لا تدخل Git، لا تصل المتصفح. وإن شككت في تسربها: **غيّرها فوراً** (rotation).

**توقيع الـ Webhook:** يوم 18 استخدمنا سراً مشتركاً يُرسل كما هو. نقطتا ضعفه:
- السر نفسه يسافر في كل طلب.
- لا يثبت أن **المحتوى** لم يتغير، ولا يمنع إعادة إرسال طلب قديم التُقط.

الحل المعتمد لدى أغلب مزودي الـ webhooks (بوابات الدفع مثلاً) هو **HMAC**: المرسِل يحسب «بصمة» للرسالة باستخدام السر ويرسل البصمة لا السر. المستقبِل يعيد الحساب ويقارن. تغيير حرف واحد في الرسالة يغيّر البصمة. وبإضافة الوقت إلى ما يُوقَّع نرفض الرسائل القديمة.

## 3. Technical Explanation

| المصطلح | ملاحظة |
|---------|--------|
| Environment variable | إعداد خارج الكود، يختلف حسب البيئة |
| `NEXT_PUBLIC_` | بادئة تجعل المتغير **يُضمَّن في كود المتصفح** وقت البناء |
| `.env.local` / `.env.example` | قيم حقيقية غير متتبَّعة / أسماء فقط متتبَّعة |
| Secret rotation | استبدال السر بآخر جديد وإبطال القديم |
| `server-only` package | حزمة تُفشل البناء إذا استورد ملف خادم داخل Client Component |
| HMAC-SHA256 | بصمة = دالة(السر، الرسالة) |
| Signature header | مثل `X-Signature: sha256=<hex>` |
| Raw body | نص الطلب الخام قبل التحليل — التوقيع يُحسب عليه بالضبط |
| Timing-safe comparison | مقارنة لا يكشف زمنها موضع الاختلاف |
| Replay attack | إعادة إرسال طلب صحيح ملتقَط |
| Rate limiting | حد أقصى للطلبات في فترة — ضد الإغراق والتخمين |
| CORS | سياسة المتصفح لطلبات المواقع الأخرى — **ليست** وسيلة مصادقة |

**لماذا raw body؟** لو حلّلت JSON ثم أعدت تحويله إلى نص قد يختلف ترتيب المفاتيح أو المسافات فتختلف البصمة.

## 4. Practical Example

التحقق من التوقيع في Route Handler (APIs قياسية في Node.js):

```ts
// app/api/webhooks/automation/route.ts
import { createHmac, timingSafeEqual } from "node:crypto";

export async function POST(request: Request) {
  const rawBody = await request.text();
  const timestamp = request.headers.get("x-timestamp") ?? "";
  const signature = request.headers.get("x-signature") ?? "";

  // 1) ارفض القديم (replay): أكثر من 5 دقائق
  const ageSeconds = Math.abs(Date.now() / 1000 - Number(timestamp));
  if (!Number.isFinite(ageSeconds) || ageSeconds > 300) {
    return Response.json({ error: "stale request" }, { status: 401 });
  }

  // 2) أعد حساب البصمة وقارن
  const expected = createHmac("sha256", process.env.WEBHOOK_SIGNING_SECRET!)
    .update(`${timestamp}.${rawBody}`)
    .digest("hex");

  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return Response.json({ error: "invalid signature" }, { status: 401 });
  }

  // 3) الآن فقط نحلّل ونتحقق بـ Zod
  const payload = JSON.parse(rawBody);
  // ...
  return Response.json({ ok: true });
}
```

## 5. Guided Exercise

**أ) جرد الأسرار** — أنشئ `docs/secrets-inventory.md`:

| السر | أين يُخزَّن | مَن يحتاجه | هل يصل المتصفح؟ | كيف يُدوَّر |
|------|-------------|-------------|-------------------|-------------|

املأه لكل سر في النظام (التطبيق + n8n).

**ب) فحص التسرب:**
1. ابحث في مخرجات البناء عن أي سر:
   ```bash
   npm run build
   grep -r "sb_secret" .next/static || echo "clean"
   ```
   كرر مع جزء من `N8N_WEBHOOK_SECRET`.
2. ابحث في تاريخ Git:
   ```bash
   git log -p --all -S "sb_secret" | head
   ```
3. ثبّت `server-only` وأضف `import "server-only";` أعلى `lib/automation.ts`. جرّب استيراده من Client Component واقرأ الخطأ.

**ج) تمرين التدوير:** غيّر `N8N_WEBHOOK_SECRET` فعلياً في الطرفين. كم دقيقة أخذ؟ هل توقف شيء أثناءها؟ وثّق الخطوات كـ runbook.

**د) مستقبِل موقَّع:** أنشئ الـ Route Handler من المثال (سيستقبل من n8n تأكيد وصول الإشعار). اختبره بـ curl بعد حساب التوقيع من Terminal:
```bash
TS=$(date +%s); BODY='{"order_id":"...","delivered":true}'
SIG=$(printf '%s.%s' "$TS" "$BODY" | openssl dgst -sha256 -hmac "$SECRET" -hex | awk '{print $NF}')
curl -i -X POST localhost:3000/api/webhooks/automation \
  -H "x-timestamp: $TS" -H "x-signature: $SIG" -d "$BODY"
```

## 6. Independent Challenge (بلا حل)

1. **وقّع الصادر:** عدّل `sendOrderEvent` ليرسل `X-Timestamp` و `X-Signature` بالطريقة نفسها. ثم تحقق منهما داخل n8n قبل أي معالجة.
   > **تحقق:** طريقة الوصول إلى الـ raw body في Webhook node (خيار Raw Body) وطريقة حساب HMAC (عقدة Crypto أو Code node) تعتمدان على إصدار n8n وإعداداته — بعض البيئات تمنع وحدات Node داخل Code node. اقرأ توثيق العقدتين لإصدارك وجرّب، وأخبرني بما وجدت؛ لن أعطيك خطوات لم أتأكد منها.
2. **اختبر كمهاجم:** (أ) غيّر حرفاً في الـ body بعد التوقيع، (ب) أعد إرسال طلب صحيح بعد 6 دقائق، (ج) أعد إرسال طلب صحيح خلال الدقائق الخمس — ما الذي يوقف (ج)؟ (تذكّر اليوم 17.)
3. **راجع كل Route Handler:** لكل endpoint في `app/api` أجب: من المسموح له؟ كيف يُتحقق من ذلك؟ ما الـ schema؟ ماذا يعود عند الخطأ؟ وأغلق أي endpoint لم يعد مستخدماً.
4. **Rate limiting — تصميم لا تنفيذ:** `/login` و `placeOrder` بلا حدود حالياً. اكتب صفحة واحدة: ما المخاطر؟ ما الحماية المدمجة في Supabase Auth؟ (اقرأ قسم Rate Limits في إعدادات مشروعك) وما الخيارات لحماية `placeOrder`؟ **لن ننفذ حلاً مخصصاً** في الثلاثين يوماً؛ وثّقه كبند مفتوح في التقرير.
5. **Headers أمنية:** ابحث عما يضيفه Next.js/Vercel افتراضياً وما يمكن إضافته في `next.config` (مثل `X-Frame-Options`, `Referrer-Policy`). أضف اثنين تفهمهما فقط.

## 7. Testing

- [ ] `grep` على مخرجات البناء نظيف من كل الأسرار.
- [ ] تاريخ Git نظيف؛ أو: وُجد سر ← دُوِّر ← وُثِّق.
- [ ] توقيع صحيح → `200`. body معدَّل → `401`. timestamp قديم → `401`. بلا headers → `401`.
- [ ] `secrets-inventory.md` يغطي الأسرار كلها مع طريقة تدوير كل منها.
- [ ] سيناريوهات E2E الستة ما زالت ناجحة بعد التوقيع.

## 8. Deliverable

توقيع HMAC في الاتجاهين + `secrets-inventory.md` + runbook التدوير + القسم الثالث من `security-report.md`.

## 9. Self Assessment

1. لماذا البصمة تُحسب على raw body؟
2. ما الذي يضيفه HMAC فوق السر المشترك في header؟
3. لماذا `timingSafeEqual` بدل `===`؟
4. رُفع `.env.local` إلى GitHub ثم حُذف. ما الخطوات بالترتيب؟
5. هل CORS يحمي الـ API من curl؟

<details><summary>الإجابات المختصرة</summary>

1. لأن أي اختلاف في التمثيل النصي (ترتيب، مسافات) يغيّر البصمة.
2. السر لا يُرسل، وسلامة المحتوى مضمونة، ومع الـ timestamp يُرفض القديم.
3. لأن المقارنة العادية تتوقف عند أول اختلاف فيكشف زمنها معلومات تساعد على تخمين البصمة.
4. دوّر كل الأسرار فوراً ← تحقق من سجلات الاستخدام ← نظّف التاريخ إن لزم ← وثّق. الحذف وحده لا يكفي.
5. لا؛ CORS قيد يطبّقه المتصفح فقط.
</details>

## Business Link

حين تربط متجر عميل ببوابة دفع ستجد التحقق من التوقيع **شرطاً** في توثيقها. من فهم HMAC مرة يقرأ توثيق أي بوابة بثقة. وجرد الأسرار مع runbook التدوير وثيقة تُسلَّم مع المشروع وتُذكر في عقد الصيانة («تدوير المفاتيح عند تغيّر الموظفين»).

## المراجع الرسمية

- Next.js — Environment Variables: https://nextjs.org/docs/app/guides/environment-variables
- Node.js — `crypto` (createHmac, timingSafeEqual): https://nodejs.org/api/crypto.html
