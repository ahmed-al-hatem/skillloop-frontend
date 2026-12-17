<div dir="rtl" lang="ar">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="src/shared/assets/brand/logo-on-dark.svg" />
  <img src="src/shared/assets/brand/logo-on-light.svg" alt="SkillLoop" width="200" />
</picture>

# واجهة SkillLoop

[English](README.md) · **العربية**

SkillLoop منصة لتبادل المهارات بواجهة عربية واتجاه من اليمين إلى اليسار. يعرض الأعضاء خدماتهم، ويحجزون خدمات الأعضاء الآخرين باستخدام **النقاط**، ويقيّم بعضهم بعضاً بعد إتمام التبادل. يضم هذا المستودع واجهة الويب للأعضاء ولوحة الإدارة.

## بيئات التشغيل

| البيئة   | مصدر البيانات                                                                                                   | الرابط                                                               |
| -------- | --------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| الإنتاج  | واجهة SkillLoop الفعلية تحت `/api/v1` وبيانات حية                                                               | [فتح الإنتاج](https://skillloop.justfortesting.ovh/)                 |
| المعاينة | نسخة على Vercel تعرض بيانات تجريبية عبر Mock Service Worker ‏(MSW). يعالج MSW طلبات API التجريبية داخل المتصفح. | [فتح المعاينة التجريبية](https://skillloop-dev-projects.vercel.app/) |

## التشغيل محلياً

ثبّت Git و**Node.js 22 أو أحدث**، ثم نفّذ الأوامر التالية.

```bash
git clone https://github.com/ahmed-al-hatem/skillloop-frontend.git
cd skillloop-frontend
npm ci
cp .env.example .env
npm run dev
```

في PowerShell، استخدم `Copy-Item .env.example .env` لنسخ الملف. افتح [http://localhost:5173](http://localhost:5173) أو العنوان الذي يعرضه Vite.

| وضع التشغيل المحلي | الإعدادات في `.env`                                                                                         |
| ------------------ | ----------------------------------------------------------------------------------------------------------- |
| API تجريبي         | تشغّل الإعدادات المنسوخة MSW عند ترك عنوان الخادم فارغاً. استخدم `VITE_USE_MOCKS=true` لتفعيل المحاكاة صراحةً. |
| API فعلي           | اضبط `VITE_USE_MOCKS=false` ووجّه `VITE_API_URL` إلى خادم يعمل، مثل `http://localhost:3000/api/v1`.          |

أعد تشغيل Vite بعد تعديل `.env`، واحتفظ بالإعدادات المحلية خارج Git. راجع [دليل البدء](docs/01-getting-started.ar.md) لتفاصيل الإعداد.

## التقنيات وهيكل المشروع

**React · TypeScript · Vite · Tailwind CSS · React Router · TanStack Query · Axios · Zod · React Hook Form · MSW · Vitest**

- يجمع `src/app/` المسارات والتخطيطات ومزوّدي التطبيق.
- يضم `src/features/` ميزات الأعضاء، ويضم `src/admin-features/` لوحة الإدارة.
- يضم `src/shared/` مكوّنات الواجهة المشتركة وعميل API. تتحقق دوال API الخاصة بكل ميزة من الاستجابات باستخدام Zod.

## المساهمة

| الأمر           | الغرض                                                         |
| --------------- | ------------------------------------------------------------- |
| `npm run dev`   | تشغيل خادم التطوير Vite                                       |
| `npm run check` | تشغيل ESLint والتحقق من الأنواع والتنسيق والبناء قبل الالتزام |
| `npm run test`  | تشغيل اختبارات Vitest                                         |
| `npm run build` | بناء التطبيق في مجلد `dist/`                                  |

ابدأ من أحدث `dev`، وأنشئ فرعاً مرتبطاً بمهمة، ثم افتح طلب دمج إلى `dev`. يشغّل CI فحوص الجودة والاختبارات. يصدر الإنتاج عبر طلب دمج من `dev` إلى `main` باستخدام دمج عادي ينشئ التزام دمج. يبني GitHub Actions صورة Docker وينشرها بعد تحديث `main`. راجع [سير عمل Git](docs/03-git-workflow.ar.md) و[قواعد المستودع](AGENTS.md).

## الفريق

يطوّر الواجهة الأمامية مطوّران يراجع كل منهما طلبات دمج الآخر:

- **Ahmed Al-Hatem** ([@ahmed-al-hatem](https://github.com/ahmed-al-hatem))، مطوّر واجهات أمامية
- **Zeina Kallaji** ([@Zeina-Kallaji](https://github.com/Zeina-Kallaji))، مطوّرة واجهات أمامية

يعمل أعضاء آخرون في فريق SkillLoop على واجهة API الخلفية وتصاميم Figma، وروابطهما في قسم [المراجع](#المراجع).

## المراجع

- [مستودع الباك إند](https://github.com/MoussabAlhussien2614/Skill-loop)
- [عقد OpenAPI](docs/back-docs/openapi.yaml) المنسوخ من مستودع الباك إند
- [تصاميم Figma](https://www.figma.com/design/VZVwajDPZQJWJ3p6yUNlCP/SKILL-LOOP-%7C-team-8?node-id=0-1&t=8JKFdg3SZqsHtFi6-1)
- [وثائق الواجهة الأمامية](docs/README.ar.md) للهيكل والمحاكاة باستخدام MSW ومراجعة الكود

</div>
