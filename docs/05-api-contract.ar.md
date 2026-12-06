<div dir="rtl">

# 05 · عقد الـ API

[English](05-api-contract.md) · **العربية**

الاتفاق بين الفرونت والباك هو **ملف OpenAPI** تبع فريق الباك إند (`openapi.yaml`، نسخة API v1). فيه كل الـ endpoints: الطلب والرد والأخطاء. **ما منستدعي إلا الـ endpoints الموجودة بهالملف.** إذا شاشة بدها شي مو موجود، اطلب من فريق الباك يضيفه لـ `openapi.yaml` أول، وبعدين ابنيه.

## وين لاقيه

- اطلب آخر نسخة من `openapi.yaml` من فريق الباك، النسخة الحالية مرفوعة بـ `docs/back-docs/openapi.yaml`، وجنبها الـ SRS والـ ERD والـ flows. لما توصل نسخة جديدة بدّل الملف بـ PR لحاله، وما تعدّله بإيدك.
- لتقراه بسهولة، افتحه بـ VS Code مع إضافة OpenAPI preview، أو الصقه بـ https://editor.swagger.io.
- كل endpoint مكتوب جنبه مين بيقدر يستدعيه (أي حدا / عضو / عضو موثّق / أدمن) وأي متطلب من الـ SRS بينفّذ.

## الأساسيات (من `openapi.yaml`)

| الموضوع         | القاعدة                                                                                           |
| --------------- | ------------------------------------------------------------------------------------------------- |
| العنوان الأساسي | `VITE_API_URL` وبينتهي بـ `/api/v1` (مثلاً `http://localhost:3000/api/v1`)                         |
| الصيغة          | JSON، و`multipart/form-data` بس لرفع الصور                                                        |
| المصادقة        | `Authorization: Bearer <accessToken>` (15 دقيقة)، وبيتجدد بـ `POST /auth/refresh`                 |
| الـ IDs         | نصوص UUID                                                                                         |
| التواريخ        | ISO 8601 بتوقيت UTC، مثلاً `2026-11-27T18:30:00Z`                                                  |
| اللغة           | `Accept-Language: ar` أو `en` (رسائل الأخطاء بتجي مترجمة)                                         |
| القوائم         | `?page=1&pageSize=20` (أكتر شي 50) ← `{ "data": [...], "meta": { "page", "pageSize", "total" } }` |
| النقاط          | دايماً أرقام صحيحة. الأرصدة والأسعار بيحسبها الباك إند، والفرونت بس بيعرضها                        |

### الخطأ (كل 4xx و5xx)

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Some fields are invalid",
    "details": [{ "field": "phone", "message": "Phone number is already used" }]
  }
}
```

الـ `code` ثابت، فاستخدمه بالكود. الـ `message` مترجم جاهز، فاعرضه للمستخدم. والـ `details` بيجي بس مع `VALIDATION_ERROR`، وفيه عنصر لكل حقل. القائمة الكاملة للأكواد موجودة بأول `openapi.yaml`.

## بالفرونت إند (`src/shared/api/`)

| الرد بـ `openapi.yaml`        | مثال             | التحقق بـ                                        |
| ----------------------------- | ---------------- | ------------------------------------------------ |
| كائن مفرد (بدون غلاف)         | `GET /me`        | `MeSchema.parse(res.data)`                       |
| قائمة `{ data }`              | `GET /me/skills` | `listSchema(SkillSchema).parse(res.data).data`   |
| قائمة بصفحات `{ data, meta }` | `GET /services`  | `paginatedSchema(ServiceSchema).parse(res.data)` |

- الـ `PageMeta` هو `{ page, pageSize, total }`. لعدد الصفحات استخدم `totalPages(meta)`.
- الـ `GET /notifications` بيقسّم الصفحات بـ cursor بدل رقم الصفحة (`?cursor=&limit=`، والرد `{ data, nextCursor, unreadCount }`): الإشعارات الجديدة بتنزل فوق والقائمة مفتوحة، وأرقام الصفحات كانت رح تكرّرها. رجّع الـ `nextCursor` متل ما هو؛ والـ `null` يعني آخر صفحة.
- أي قائمة فيها «عرض المزيد» بتمرّ على `uniqueById` من `@/shared/lib/uniqueById`، لحتى العنصر اللي تحرّك بين تحميل صفحتين ما يطلع مرتين.
- كل فشل بيصير `ApiRequestError` فيه `code` و`message` و`status` و`details`. للفورمات، `error.fieldErrors` بيعطيك `{ field: message }`.
- الـ client بيبعت `Authorization` و`Accept-Language` (`ar` أو `en`، من `<html lang>`) مع كل طلب.
- الـ `401` والـ `403 FORBIDDEN` بيمرّوا على hooks بتسجّلها ميزة الـ auth: `setUnauthorizedHandler` (ممكن يجدد التوكن بـ `POST /auth/refresh` ويعيد الطلب، وإلا بينمسح التوكن) و`setForbiddenHandler` (مثلاً لما تنسحب صلاحية الأدمن بنص الجلسة).

## بناء endpoint

1. لاقيه بـ `openapi.yaml`.
2. شغّل `/add-endpoint` بـ Claude Code أو Codex، أو امشِ على [06 · البيانات الوهمية](06-mocking.ar.md). هيك بينكتب الـ Zod schema (مطابق لـ schema الـ OpenAPI)، ودالة الـ api، والـ query hook، والـ mock تبع MSW.
3. لما يشتغل الباك الحقيقي، جرّب مع `VITE_USE_MOCKS=false`.

</div>
