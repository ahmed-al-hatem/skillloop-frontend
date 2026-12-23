<div dir="rtl" lang="ar">

<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="src/shared/assets/brand/logo-on-dark.svg" />
  <img src="src/shared/assets/brand/logo-on-light.svg" alt="SkillLoop" width="240" />
</picture>

<h1>واجهة SkillLoop</h1>

منصة عربية لتبادل المهارات بالنقاط بدلاً من المال.

[![CI](https://github.com/ahmed-al-hatem/skillloop-frontend/actions/workflows/ci.yml/badge.svg?branch=dev)](https://github.com/ahmed-al-hatem/skillloop-frontend/actions/workflows/ci.yml)
[![إصدار React](https://img.shields.io/github/package-json/dependency-version/ahmed-al-hatem/skillloop-frontend/react)](package.json)
[![إصدار TypeScript](https://img.shields.io/github/package-json/dependency-version/ahmed-al-hatem/skillloop-frontend/dev/typescript)](package.json)
[![إصدار Vite](https://img.shields.io/github/package-json/dependency-version/ahmed-al-hatem/skillloop-frontend/dev/vite)](package.json)

[English](README.md) · **العربية**

[التطبيق](https://skillloop.justfortesting.ovh/) · [نسخة تجريبية ببيانات وهمية](https://skillloop-dev-projects.vercel.app/) · [الوثائق](docs/README.ar.md)

</div>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/home-dark.webp" />
  <img src="docs/images/home-light.webp" alt="الصفحة الرئيسية في SkillLoop وفيها مربع بحث عن المهارات ورسم لطالبين أمام حاسوب محمول" />
</picture>

## عن المشروع

يعرض الأعضاء خدماتهم، ويحجزون خدمات غيرهم **بالنقاط**، ثم يقيّم بعضهم بعضاً. تُحجز النقاط عند طلب الخدمة، ولا تصل إلى مقدّمها إلا بعد تأكيد إتمام العمل. وإذا حدثت مشكلة، يستطيع الطرفان متابعة النزاع حتى تبتّ فيه الإدارة.

يضم هذا المستودع تطبيق الويب للأعضاء ولوحة الإدارة. أما الـ API فيُطوَّر في [مستودع منفصل](https://github.com/MoussabAlhussien2614/Skill-loop).

## لقطات من التطبيق

|                                    تصفّح المهارات                                     |                                   الحجوزات                                    |
| :----------------------------------------------------------------------------------: | :---------------------------------------------------------------------------: |
|   ![صفحة المهارات وفيها البحث والتصنيفات وبطاقات الخدمات](docs/images/skills.webp)   | ![صفحة الحجوزات وفيها تصفية الحالات ومراحل كل حجز](docs/images/bookings.webp) |
|                                     **المحفظة**                                      |                         **النزاعات في لوحة الإدارة**                          |
| ![صفحة المحفظة وفيها النقاط المتاحة والمحجوزة وسجل الحركات](docs/images/wallet.webp) |  ![جدول النزاعات المفتوحة مرتبة من الأقدم](docs/images/admin-disputes.webp)   |

<details>
<summary>على الهاتف</summary>

<p align="center">
  <img src="docs/images/mobile-home.webp" alt="الصفحة الرئيسية على الهاتف" width="280" />
  &nbsp;&nbsp;
  <img src="docs/images/mobile-skills.webp" alt="صفحة المهارات على الهاتف" width="280" />
</p>

</details>

تعرض جميع اللقطات بيانات وهمية.

## الميزات

**للأعضاء**

- البحث عن الخدمات بالكلمة والتصنيف والنوع (جلسة مباشرة أو منتج رقمي)
- الحجز بالنقاط ومتابعة كل حجز من الطلب إلى الإتمام
- عرض النقاط المتاحة والمحجوزة وسجل الحركات كاملاً
- شراء باقات النقاط. الدفع محاكاة ولا يُخصم أي مال حقيقي
- فتح النزاعات والرد عليها، وكتابة التقييمات، واستقبال الإشعارات

**للإدارة**

- نظرة عامة على نشاط المنصة
- إدارة الأعضاء والخدمات والحجوزات والتصنيفات وباقات النقاط
- البتّ في النزاعات، ومراجعة طلبات التوثيق، والاطلاع على سجل المشتريات

الواجهة من اليمين إلى اليسار، وتعمل على الهاتف وسطح المكتب، ولها وضعان فاتح وداكن.

## التشغيل المحلي

تحتاج إلى Git و**Node.js 22 أو أحدث**.

<div dir="ltr">

```bash
git clone https://github.com/ahmed-al-hatem/skillloop-frontend.git
cd skillloop-frontend
npm ci
cp .env.example .env
npm run dev
```

</div>

في PowerShell، استخدم `Copy-Item .env.example .env` لنسخ الملف. ثم افتح [http://localhost:5173](http://localhost:5173).

لا تحتاج إلى خادم خلفي: يجيب [Mock Service Worker](https://mswjs.io/) ‏(MSW) افتراضياً عن طلبات الـ API داخل المتصفح. تجد الحسابات التجريبية في [`auth.data.ts`](src/features/auth/mocks/auth.data.ts).

لاستخدام خادم حقيقي، عدّل `.env` ثم أعد تشغيل Vite:

| المتغيّر          | القيمة                                           |
| ---------------- | ------------------------------------------------ |
| `VITE_USE_MOCKS` | `false`                                          |
| `VITE_API_URL`   | عنوان الخادم، مثل `http://localhost:3000/api/v1` |

راجع [دليل البدء](docs/01-getting-started.ar.md) لكل الخيارات.

## الأوامر

| الأمر            | الغرض                                 |
| ---------------- | ------------------------------------- |
| `npm run dev`    | تشغيل خادم التطوير                    |
| `npm run check`  | فحص الكود والأنواع والتنسيق ثم البناء |
| `npm run test`   | تشغيل اختبارات Vitest                 |
| `npm run format` | إصلاح التنسيق                         |
| `npm run build`  | بناء التطبيق في مجلد `dist/`          |

## هيكل المشروع

<div dir="ltr">

```text
src/
├── app/              Router, providers and layouts
├── features/         Member features (auth, bookings, services, wallet, …)
├── admin-features/   Admin dashboard, organized the same way
├── shared/           Reusable UI, hooks and the API client
└── mocks/            Sample data and MSW setup
```

</div>

بُني المشروع باستخدام React وTypeScript وVite وTailwind CSS وReact Router وTanStack Query وReact Hook Form وZod الذي يتحقق من كل استجابة من الـ API. يشرح [هيكل المشروع](docs/02-project-structure.ar.md) قواعد البنية، ويمثّل [`openapi.yaml`](docs/back-docs/openapi.yaml) عقد الـ API.

## النشر

| البيئة    | الفرع  | البيانات     | طريقة النشر                                            |
| --------- | ------ | ------------ | ------------------------------------------------------ |
| الإنتاج   | `main` | API حقيقي    | يبني GitHub Actions صورة Docker ويرفعها إلى سجل GitHub |
| التجريبية | `dev`  | بيانات وهمية | يبني Vercel كل تحديث                                   |

## المساهمة

اقرأ [دليل المساهمة](CONTRIBUTING.ar.md) قبل فتح طلب دمج، وأبلغ عن الأخطاء في [Issues](https://github.com/ahmed-al-hatem/skillloop-frontend/issues).

- **الأمان:** أبلغ عن الثغرات بشكل خاص كما توضّح [سياسة الأمان](SECURITY.ar.md).
- **إمكانية الوصول:** تجد الدعم الحالي والنواقص المعروفة في [بيان إمكانية الوصول](ACCESSIBILITY.ar.md).

## الفريق

يطوّر الواجهة الأمامية مطوّران يراجع كل منهما طلبات دمج الآخر:

- **Ahmed Al-Hatem** ([@ahmed-al-hatem](https://github.com/ahmed-al-hatem))، مطوّر واجهات أمامية
- **Zeina Kallaji** ([@Zeina-Kallaji](https://github.com/Zeina-Kallaji))، مطوّرة واجهات أمامية

يعمل أعضاء آخرون في فريق SkillLoop على [الـ API الخلفي](https://github.com/MoussabAlhussien2614/Skill-loop) و[تصاميم Figma](https://www.figma.com/design/VZVwajDPZQJWJ3p6yUNlCP/SKILL-LOOP-%7C-team-8?node-id=0-1&t=8JKFdg3SZqsHtFi6-1).

## الرخصة

© 2026 المساهمون في SkillLoop. جميع الحقوق محفوظة.

لا يحمل هذا المشروع رخصة مفتوحة المصدر. يمكنك الاطلاع عليه وعمل fork له على GitHub، وتشغيله محلياً للمساهمة فيه أو للبحث عن مشكلات أمنية. ويحتاج أي استخدام آخر، ومنه نسخ الكود أو نشره أو بيعه، إلى إذن خطي من الفريق.

</div>
