# Documentation — المراجع الرسمية

> **القاعدة:** مصدر أو مصدران رسميان لكل موضوع. لا دورات فيديو، لا مقالات عشوائية.
> **عند التعارض** بين درس في هذه الأكاديمية والتوثيق الرسمي الحالي: **التوثيق الرسمي هو الصحيح** — وأخبرني لأحدّث الدرس.

## حالة التحقق

أُعدّ المنهج في نوفمبر 2026. جلسة الإعداد لم تستطع فتح صفحات التوثيق مباشرة (قيود شبكة على `nextjs.org` و `supabase.com` و `docs.n8n.io`)؛ التحقق تم عبر نتائج البحث وأداة توثيق Supabase. لذلك:

| النقطة | الحالة |
|--------|--------|
| Next.js 16: الحد الأدنى Node 20.9، `proxy.ts` بدل `middleware.ts`، `create-next-app` | ✅ مؤكد من نتائج البحث في التوثيق الرسمي |
| Supabase: `@supabase/ssr`، `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`، `getClaims()`، ملفات `lib/supabase/*` و `proxy.ts` | ✅ مؤكد من توثيق Supabase |
| n8n: Test/Production URL، Error Trigger لا يعمل مع التنفيذ اليدوي، متطلبات Node لتثبيت npm وانتهاء دعمه مع 3.0 | ✅ مؤكد من نتائج البحث في التوثيق الرسمي |
| n8n: Supabase credential يستخدم Host + Secret key؛ تعطيل المفاتيح القديمة نهاية 2026 | ✅ مؤكد من نتائج البحث |
| أسماء عمليات Supabase node بدقة (خاصة Update)، وطريقة raw body + HMAC داخل n8n | ⚠️ يعتمد على الإصدار — موسوم «تحقق» في الأيام 16 و 22 |
| شروط الخطط المجانية (Vercel Hobby غير تجاري، حدود Supabase المجانية والنسخ الاحتياطي) | ⚠️ من معرفتي العامة — اقرأ الشروط الحالية قبل الاعتماد |
| عناوين الروابط التفصيلية أدناه | ⚠️ قد تتغير المسارات؛ إن لم يفتح رابط فابحث بعنوان الصفحة داخل موقع التوثيق نفسه |

## المراجع حسب الموضوع

### أساسيات الويب و JavaScript (الأيام 1–3)

| الموضوع | المرجع |
|---------|--------|
| كيف يعمل الويب، HTML، CSS، JavaScript | MDN Web Docs — https://developer.mozilla.org/ |
| Fetch API | https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch |
| HTTP status codes | https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status |
| Chrome DevTools | https://developer.chrome.com/docs/devtools |

### TypeScript (اليوم 4)

| الموضوع | المرجع |
|---------|--------|
| Handbook | https://www.typescriptlang.org/docs/handbook/intro.html |

### Git & GitHub (اليوم 5)

| الموضوع | المرجع |
|---------|--------|
| Pro Git (الكتاب الرسمي المجاني) | https://git-scm.com/book/en/v2 |
| GitHub Docs | https://docs.github.com/ |

### React (الأيام 7–8)

| الموضوع | المرجع |
|---------|--------|
| Learn React | https://react.dev/learn |
| API Reference | https://react.dev/reference/react |

### Next.js (الأيام 9، 12، 18، 22)

| الموضوع | المرجع |
|---------|--------|
| App Router — Getting Started | https://nextjs.org/docs/app/getting-started |
| Environment Variables | https://nextjs.org/docs/app/guides/environment-variables |

> تأكد أنك في توثيق **App Router** وليس Pages Router، وأن الإصدار في أعلى الصفحة يطابق إصدار مشروعك.

### Supabase و PostgreSQL (الأيام 10–11، 16، 21، 23)

| الموضوع | المرجع |
|---------|--------|
| Server-Side Auth for Next.js | https://supabase.com/docs/guides/auth/server-side/nextjs |
| Row Level Security | https://supabase.com/docs/guides/database/postgres/row-level-security |
| Database Functions | https://supabase.com/docs/guides/database/functions |
| PostgreSQL Documentation (مرجع SQL) | https://www.postgresql.org/docs/current/ |

### n8n (الأيام 13–18، 22)

| الموضوع | المرجع |
|---------|--------|
| التوثيق الرئيسي | https://docs.n8n.io/ |
| Webhook node | https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.webhook/ |
| Error handling | https://docs.n8n.io/flow-logic/error-handling/ |
| Supabase node | https://docs.n8n.io/integrations/builtin/app-nodes/n8n-nodes-base.supabase/ |

### الإشعارات (اليوم 16)

| الموضوع | المرجع |
|---------|--------|
| Telegram Bot API | https://core.telegram.org/bots |

### الأمن (الأيام 20–22)

| الموضوع | المرجع |
|---------|--------|
| OWASP Top 10 | https://owasp.org/www-project-top-ten/ |
| Zod | https://zod.dev/ |
| Node.js `crypto` | https://nodejs.org/api/crypto.html |

### الاختبار والنشر (اليوم 23)

| الموضوع | المرجع |
|---------|--------|
| Vitest | https://vitest.dev/guide/ |
| Vercel Docs | https://vercel.com/docs |
| Netlify Docs (البديل) | https://docs.netlify.com/ |

### الأعمال (الأيام 24–30)

لا توثيق رسمي. المراجع هي: محادثاتك الحقيقية، بياناتك (`git log`، سجل الساعات)، والجهات الرسمية العمانية للجانب النظامي — ابدأ من القنوات الرسمية لوزارة التجارة والصناعة وترويج الاستثمار، ومن الجهة المختصة في كليتك.

## كيف تقرأ التوثيق (مهارة تُبنى خلال البرنامج)

1. **تحقق من الإصدار** أعلى الصفحة قبل القراءة.
2. ابدأ بـ **Getting Started / Quickstart** ثم انتقل للمرجع (Reference) عند الحاجة لتفصيل.
3. انسخ المثال الرسمي **وافهمه سطراً سطراً** قبل تعديله.
4. إذا قال AI شيئاً يخالف التوثيق: التوثيق أصح. نماذج AI — وأنا منها — قد تحمل معلومات قديمة عن تقنيات سريعة التغير.
5. دوّن في `glossary.md` كل مصطلح جديد بكلماتك.
