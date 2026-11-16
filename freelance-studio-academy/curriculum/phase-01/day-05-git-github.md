# اليوم 5 — Git & GitHub

> **المرحلة:** 1 · **النوع:** 🟦 عادي · **الوقت:** 60–75 دقيقة · **المتطلب السابق:** اليوم 1

## 0. تشخيص سريع

هل تستطيع دون بحث: إنشاء branch، عمل commit، دمجه، حل conflict، والتراجع عن commit؟ إن كانت الإجابة «نعم» للخمسة، أثبتها في التحدي المستقل مباشرة.

## 1. Learning Objective

- تستخدم دورة العمل اليومية: branch → commit → push → Pull Request → merge.
- تكتب commit messages مفهومة.
- تمنع تسريب الأسرار عبر `.gitignore`.
- تتراجع عن خطأ بأمان.

## 2. Simple Explanation

Git = نقاط حفظ (save points) لمشروعك مع إمكانية العودة لأي نقطة. GitHub = نسخة على الإنترنت + واجهة للمراجعة والتعاون.

لماذا يهمك كـ freelancer؟
1. **شبكة أمان:** جرّب أي شيء؛ التراجع ممكن دائماً.
2. **دليل عمل:** سجل الـ commits يثبت للعميل ما أُنجز ومتى.
3. **التسليم:** تسليم الكود عبر repo هو المعيار المهني.

## 3. Technical Explanation

| المصطلح | المعنى |
|---------|--------|
| Repository | المشروع مع تاريخه |
| Working tree / Staging / Commit | ملفاتك الآن / ما اخترته للحفظ / نقطة الحفظ |
| Branch | خط عمل مستقل |
| `main` | الفرع المستقر — يجب أن يعمل دائماً |
| Remote / `origin` | النسخة على GitHub |
| Pull Request (PR) | طلب دمج مع مراجعة |
| Merge conflict | تعديلان متعارضان على نفس الأسطر |
| `.gitignore` | ملفات لا تُتتبَّع أبداً |

الأوامر الأساسية (كلها أوامر Git قياسية):

```bash
git status                 # ما الوضع الآن؟ (استخدمه باستمرار)
git switch -c feature/x    # فرع جديد
git add <file>             # اختر ما تحفظه
git commit -m "message"
git push -u origin feature/x
git log --oneline
git diff                   # ماذا غيّرت؟
git restore <file>         # تراجع عن تعديل غير محفوظ
git revert <commit>        # commit جديد يعكس commit قديماً (آمن)
```

صيغة commit message نعتمدها (Conventional Commits مبسطة):
`feat: add cart total` · `fix: reject zero quantity` · `docs: update architecture` · `refactor: ...` · `test: ...`

## 4. Practical Example

`.gitignore` الأساسي لمشاريعنا:

```
node_modules/
.env
.env.local
.env*.local
.next/
.DS_Store
```

**قاعدة أمنية:** الملف الذي دخل تاريخ Git مرة يبقى فيه حتى لو حذفته لاحقاً. إذا رُفع مفتاح سري إلى GitHub: اعتبره **مسرَّباً** وغيّره فوراً (rotate) — الحذف لا يكفي. (التفصيل اليوم 22.)

## 5. Guided Exercise

داخل نسختك من هذا الـ repo:

1. `git status` — ما الفرع الحالي؟ ما الملفات غير المتتبَّعة؟
2. تأكد أن `.gitignore` في جذر الـ repo يحوي الأسطر أعلاه. تحقق: هل `node_modules` داخل `exercises/phase-01-order-engine/` متجاهَل؟
3. أنشئ فرعاً `feature/order-engine`.
4. اعمل commits **صغيرة ومنفصلة**: واحد لـ types، واحد لـ cart، واحد لـ api. استخدم `git add <file>` لا `git add .`.
5. `git push` ثم افتح Pull Request على GitHub واقرأ الـ diff بنفسك كأنك تراجع عمل شخص آخر.
6. ادمج الـ PR.

## 6. Independent Challenge (بلا حل)

1. **اصنع conflict عمداً وحُلَّه:** فرعان يعدّلان السطر نفسه في `types.ts`. ادمج الأول ثم الثاني، وحُل التعارض يدوياً (لا تختر «accept all»؛ اقرأ العلامات `<<<<<<<` وافهمها).
2. **اصنع خطأ وتراجع عنه:** اعمل commit يكسر `cartTotal`، ثم تراجع عنه بـ `git revert`. اشرح لي لماذا `revert` أأمن من حذف الـ commit من التاريخ في فرع مشترك.
3. **محاكاة تسريب:** أنشئ `.env.local` فيه `FAKE_SECRET=123`. أثبت لي بأمر واحد أن Git يتجاهله.

## 7. Testing

- [ ] `git log --oneline` يُظهر ≥ 5 commits برسائل بصيغتنا.
- [ ] PR مدموج واحد على الأقل على GitHub.
- [ ] `git status` نظيف، و `git check-ignore -v .env.local` يُظهر القاعدة التي تتجاهله.
- [ ] `node_modules` غير موجود على GitHub.

## 8. Deliverable

Order Engine مرفوع على GitHub بتاريخ commits مقروء.

## 9. Self Assessment

1. ما الفرق بين `git restore` و `git revert`؟
2. رفعت مفتاحاً سرياً ثم حذفته في commit تالٍ. هل انتهت المشكلة؟
3. لماذا commits صغيرة أفضل من commit واحد كبير؟
4. ما وظيفة منطقة الـ staging؟

<details><summary>الإجابات المختصرة</summary>

1. `restore` يلغي تعديلات غير محفوظة في ملف؛ `revert` ينشئ commit جديداً يعكس commit سابقاً.
2. لا؛ المفتاح باقٍ في التاريخ. يجب تغييره من المصدر.
3. أسهل في المراجعة، وفي تحديد مصدر الخطأ، وفي التراجع عن جزء دون الباقي.
4. اختيار ما يدخل الـ commit القادم بالضبط.
</details>

## Business Link

- سلّم كل مشروع عميل في repo خاص، وانقل ملكيته له عند السداد النهائي (بند تضعه في الـ SOW — اليوم 26).
- سجل الـ commits هو دفاعك عند خلاف «ماذا أنجزت؟».
- حسابك على GitHub جزء من الـ Portfolio (اليوم 29).

## المراجع الرسمية

- Pro Git (الكتاب الرسمي، الفصول 2–3): https://git-scm.com/book/en/v2
- GitHub Docs — Pull requests: https://docs.github.com/en/pull-requests
