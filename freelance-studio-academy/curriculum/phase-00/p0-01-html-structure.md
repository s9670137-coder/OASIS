# P0-1 — HTML: هيكل الصفحة والوسوم الدلالية

> **المرحلة:** 0 · **النوع:** 🟦 عادي · **الوقت:** 60 دقيقة · **المتطلب السابق:** لا شيء

## 1. Learning Objective

تكتب بيدك، بلا AI، صفحة HTML صحيحة الهيكل فيها عنوان وقائمة منتجات بصور وروابط، وتشرح وظيفة كل وسم استخدمته.

## 2. Simple Explanation

HTML هو **هيكل** الصفحة، مثل هيكل البيت: يقول «هنا عنوان، هنا فقرة، هنا صورة، هنا رابط». لا يقول كيف يبدو (هذا عمل CSS) ولا ماذا يحدث عند الضغط (هذا عمل JavaScript).

كل عنصر يتكون من **وسم** (tag) يفتح ويغلق، وقد يحمل **خصائص** (attributes):

```html
<a href="https://example.com">نص الرابط</a>
```

الاختيار الصحيح للوسم يهم: محركات البحث وقارئات الشاشة للمكفوفين تفهم الصفحة من الوسوم، لا من شكلها.

## 3. Technical Explanation

| المصطلح | المعنى |
|---------|--------|
| `<!DOCTYPE html>` | أول سطر: يعلن أن المستند HTML5 |
| `<html lang="ar" dir="rtl">` | الجذر؛ اللغة واتجاه الكتابة |
| `<head>` | معلومات عن الصفحة (لا تظهر): `<title>`, `<meta charset="UTF-8">`, `<meta name="viewport" ...>` |
| `<body>` | كل ما يظهر للمستخدم |
| `<h1>`–`<h6>` | عناوين؛ `h1` واحد فقط للصفحة |
| `<p>` | فقرة |
| `<a href>` | رابط |
| `<img src alt>` | صورة؛ `alt` نص بديل إلزامي |
| `<ul>/<ol>` + `<li>` | قائمة غير مرتبة / مرتبة |
| `<header> <main> <footer>` | أجزاء دلالية للصفحة |
| `<section>` | قسم موضوعي له عنوان عادة |
| `<article>` | محتوى مستقل يصح أن يُنشر وحده (بطاقة منتج، تدوينة) |
| `<div>` | حاوية بلا معنى — تُستخدم فقط حين لا يوجد وسم أنسب |
| Attribute | خاصية داخل الوسم: `class`, `id`, `href` |
| Semantic HTML | اختيار الوسم حسب معنى المحتوى لا شكله |

**الجواب على سؤال الاختبار (أ-1):** `div` بلا معنى، `section` قسم له موضوع، `article` محتوى يقف وحده. الفرق يهم للبحث وقارئات الشاشة ولسهولة صيانة الكود.

## 4. Practical Example

```html
<!DOCTYPE html>
<html lang="ar" dir="rtl">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>متجر تجريبي</title>
  </head>
  <body>
    <header>
      <h1>متجر الأمثلة</h1>
    </header>
    <main>
      <section>
        <h2>الأكثر مبيعاً</h2>
        <article>
          <h3>مصباح مكتب</h3>
          <p>سعر: 4.500 ر.ع</p>
        </article>
      </section>
    </main>
    <footer>
      <p>بيانات تجريبية</p>
    </footer>
  </body>
</html>
```

## 5. Guided Exercise

أنت تكتب، وأنا أوجّه:

1. أنشئ المجلد `exercises/phase-00/lesson-01/` وبداخله ملف `index.html`.
2. اكتب الهيكل الأساسي (doctype، html، head، body) **بيدك من الأمثلة أعلاه، لا بنسخ ولصق**، وضع `<title>` من عندك.
3. افتح الملف في المتصفح (انقر مرتين عليه، أو في VS Code بزر يمين ← Open with Live Server إن ثبّتّه، وإلا فالنقر المزدوج يكفي).
4. أضف `<h1>` وفقرة واحدة. حدّث المتصفح.
5. أرسل لي الكود وصورة أو وصفاً لما ظهر.

## 6. Independent Challenge (بلا حل)

في الملف نفسه ابنِ **صفحة منتجات** فيها:
- `header` فيه `h1` باسم المتجر.
- `main` فيه `section` بعنوان `h2`، وفي داخله **ثلاثة** `article`، كل واحد: `h3` اسم المنتج، `img` بـ `alt` مفيد (استخدم أي رابط صورة أو ملف محلي)، فقرة بالسعر، ورابط «التفاصيل».
- `footer` فيه فقرة.

قيود: لا `div` أبداً في هذه الصفحة (ستفهم لماذا بعد قليل)، ولا CSS ولا JavaScript.

## 7. Testing

- [ ] الصفحة تُفتح في المتصفح وتعرض كل المحتوى والنص يبدأ من اليمين.
- [ ] في DevTools (`Cmd + Option + I`) ← تبويب Elements: الهيكل مطابق لما كتبت وبلا أخطاء.
- [ ] كل `img` فيها `alt` غير فارغ.
- [ ] في الصفحة `h1` واحد فقط، والعناوين متسلسلة (h1 ثم h2 ثم h3).
- [ ] (اختياري) ألصق الكود في W3C Markup Validator (validator.w3.org) وسجّل الملاحظات.

## 8. Deliverable

`exercises/phase-00/lesson-01/index.html` يحقق شروط التحدي، مرفوعاً في commit.

## 9. Self Assessment

1. ما الفرق بين `<article>` و`<div>`؟
2. لماذا نكتب `alt` للصورة؟
3. أين يوضع `<title>` وماذا يفعل؟
4. ما الفرق بين الوسم والخاصية؟ مثال لكلٍّ.

## Business Link

صفحة HTML سليمة الهيكل أساس أي موقع تبيعه، وهي ما يجعل الموقع يظهر بشكل صحيح في Google وعلى قارئات الشاشة. عميل لا يرى HTML، لكن يتأثر به في ترتيب موقعه وفي إمكانية وصول كل زبائنه إليه.

## المراجع الرسمية

- MDN — HTML basics: https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/Basic_HTML_syntax
- MDN — HTML elements reference: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements
