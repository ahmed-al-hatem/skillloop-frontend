<div dir="rtl">

# 07 · الاصطلاحات

[English](07-conventions.md) · **العربية**

التنسيق أوتوماتيكي (Prettier وEditorConfig، بيتنسّق مع الحفظ). هون الأشياء اللي الأدوات ما بتقرّرها عنك.

## التسمية

| الشي              | الأسلوب                  | مثال                                   |
| ----------------- | ------------------------ | -------------------------------------- |
| ملف المكوّن واسمه  | PascalCase               | `ServiceCard.tsx` → `ServiceCard`      |
| نوع الـ Props     | `<Component>Props`       | `ServiceCardProps`                     |
| Hook              | `useX` بـ camelCase      | `useServices`                          |
| باقي الملفات      | kebab-case + لاحقة الدور | `service.schema.ts`، `services.api.ts` |
| مجلد الـ feature  | kebab-case               | `admin-members/`                       |
| Zod schema ونوعها | `XSchema` و`X`           | `MatchSchema` و`Match`                 |
| الثوابت           | UPPER_SNAKE_CASE         | `ROUTES`، `QUERY_STALE_TIME`           |

- **Named exports بس** (`export function X`)، بدون `export default`.
- مكوّن واحد بكل ملف (دوال مساعدة صغيرة خاصة بنفس الملف ما في مشكلة).

## TypeScript والبيانات

- الأنواع بتطلع من Zod: `export type Match = z.infer<typeof MatchSchema>`. لا تكتب نفس النوع يدوياً.
- ممنوع `any`. إذا فعلاً ما بتعرف النوع استخدم `unknown` وتحقق منه.
- بيانات السيرفر مكانها TanStack Query، لا تنسخها لـ `useState`.
- مفاتيح الـ query: object واحد لكل feature (`servicesKeys`) بـ `features/<f>/api/<f>.queries.ts`.

## الفورمز

react-hook-form مع Zod:

```tsx
const form = useForm<LoginInput>({ resolver: zodResolver(LoginInputSchema) });

<Input id="email" {...form.register('email')} error={form.formState.errors.email?.message} />;
```

أخطاء التحقق من السيرفر (`VALIDATION_ERROR`، 400) بتجيبها من `ApiRequestError.fieldErrors`، واعرضها بـ `form.setError(field, …)`.

## التنسيق (Styling)

- **Tailwind بس**، ومنجمع الكلاسات بـ `cn()`: `cn('p-4', isActive && 'bg-accent')`.
- استخدم **الـ tokens** مو ألوان مباشرة: `bg-primary`، `text-muted-foreground`، `border-border`، `bg-card`، `text-destructive`. موجودين بـ `src/styles/index.css` ومأخوذين من ألوان الهوية — شوف [design/README.ar.md](../design/README.ar.md).
- ممنوع `style={{}}` وممنوع CSS modules.

## RTL (العربي أولاً)

التطبيق `dir="rtl"`. استخدم كلاسات **منطقية** ليشتغل كمان بـ LTR:

| ❌ لا                | ✅ نعم              |
| -------------------- | ------------------- |
| `ml-2` / `mr-2`      | `ms-2` / `me-2`     |
| `pl-4` / `pr-4`      | `ps-4` / `pe-4`     |
| `left-0` / `right-0` | `start-0` / `end-0` |
| `text-left`          | `text-start`        |
| `rounded-l-md`       | `rounded-s-md`      |

الأيقونات اللي إلها اتجاه (أسهم) بدها `rtl:rotate-180`.

## حالات الواجهة

كل شاشة بتجيب بيانات لازم تعالج: **التحميل** (`Spinner`)، **الخطأ** (`ErrorState` مع إعادة المحاولة)، **الفاضي** (`EmptyState`).

## shadcn/ui (اختياري)

ملف `components.json` جاهز والـ tokens تبعنا بأسماء shadcn، يعني:

```bash
npx shadcn@latest add dialog
```

بيحط المكوّن بـ `src/shared/components/ui/`. غيّر اسم الملف لـ PascalCase (`Dialog.tsx`) وافتحه بـ PR صغير لحاله. تأكد قبل إنه المكوّن مو موجود.

## النصوص

نصوص الواجهة بالعربي حالياً ومكتوبة مباشرة بالمكونات. إذا قررنا i18n لاحقاً منستخرجها، لا تبني نظام ترجمة قبل ما ينتقرر.

## التنبيهات والتأكيدات

اختار **أقل احتكاك بيحمي المستخدم**. كل ما كان التراجع أصعب، زِد الاحتكاك.

| المستوى            | متى                                                      | النمط                                                                                        |
| ------------------ | -------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| قابل للتراجع       | الإجراء ممكن يتراجع عنه (إلغاء تفعيل، إخفاء، إيقاف مؤقت) | نفّذ فوراً، وبعدها toast فيه زر **«تراجع»** (7 ثواني)                                          |
| متوسط              | صعب أو مستحيل التراجع، وتأثيره محدود                     | `ConfirmDialog` مع `risk="medium"`                                                           |
| عالي               | ما بيرجع، أو بيأثر على ناس تانيين (إيقاف، أرشفة)         | `ConfirmDialog` مع `risk="high"`: سبب `reason` مع `confirmWord` أو `acknowledge`             |
| تغييرات غير محفوظة | في فورم بمودال أو صفحة فيها تعديلات                      | المودال: `useDiscardGuard` + `DiscardChangesDialog`. تغيير الصفحة: `useUnsavedChangesPrompt` |
| تسجيل الخروج       | دائماً                                                    | تأكيد متوسط (ممكن يضيع شغل غير محفوظ)، وزر الإلغاء بيقول «البقاء في الحساب»                  |

### صياغة النصوص

- ممنوع الأزرار الغامضة: لا «نعم / لا / حسناً / موافق / OK / Cancel».
- زر التأكيد بيسمّي الإجراء ونتيجته: «حذف المهارة»، «أرشفة الخدمة»، «إزالة الصورة». مو «حذف» ولا «تأكيد».
- خلّي «إلغاء» (الافتراضي) بس إذا كان واضح. غير هيك قول شو بيصير: «متابعة التعديل»، «البقاء في الحساب»، «إبقاؤه مفعّلاً». لا تستخدم «تراجع» على زر إلغاء، لأنها زر التراجع بالـ toast.
- كل dialog بيذكر النتيجة **بجملة وحدة قصيرة** (`description` أو `effect`).
- `pendingLabel` عبارة مضارعة بتنتهي بـ «…»: «جارٍ الحذف…».
- الإجراءات المدمّرة (حذف، إزالة، أرشفة، تجاهل، إيقاف) بتستخدم `confirmVariant="destructive"`. و`risk="high"` بيحطها لحاله.

### الـ Toasts

```tsx
const toast = useToast();
toast.success('حُذفت المهارة', { description: '«تصميم» لم تعد في ملفك.' });
toast.success('تم إلغاء تفعيل «ويب»', { action: { label: 'تراجع', onClick: undo } });
```

- بتختفي بعد **4.5 ثانية**، و**7 ثواني** إذا فيها زر إجراء. لا تغيّر `duration` إلا للضرورة.
- أقصى حد **3** على الشاشة، والأقدم بيتشال.
- المؤقت **بيوقف عند الـ hover** وطول ما الـ focus جوّا الـ toast.
- نفس النوع ونفس العنوان بيستبدل الموجود على الشاشة بدل ما يتكدّس.
- قارئ الشاشة بيسمعها عبر مناطق `aria-live` (`polite` للنجاح والمعلومة، و`assertive` للأخطاء).
- الـ toast بيأكد اللي صار بصيغة الماضي («حُذفت المهارة»). والخطأ بيقول شو ما تغيّر وشو يعمل المستخدم.

### `useConfirm()`

لتأكيد سريع بدون ما تحتفظ بحالة dialog. بيرجع `true` بس إذا أكّد المستخدم ونجح `onConfirm`.

```tsx
const confirm = useConfirm();

const ok = await confirm({
  risk: 'medium',
  title: 'حذف «تصميم شعار»؟',
  description: 'لن تظهر في ملفك بعد الآن.',
  confirmVariant: 'destructive',
  confirmLabel: 'حذف المهارة',
  pendingLabel: 'جارٍ الحذف…',
  onConfirm: () => deleteSkill.mutateAsync(id), // بيظهر المؤشر؛ إذا فشل بيضل الـ dialog مفتوح لإعادة المحاولة
});
```

### إمكانية الوصول (a11y)

- `ConfirmDialog` بيرسم `alertdialog`: زر Esc بيسكّره، والضغط على الخلفية لا.
- الـ focus بيبدأ على **إلغاء** حتى لو في حقول، فـ Enter ما بيأكد بالغلط.
- عند الإغلاق بيرجع الـ focus للعنصر اللي فتحه.
- وقت التنفيذ الـ dialog بيضل مفتوح، وEsc والإلغاء والحقول معطّلة.
- الحركة (الـ dialog وشريط تقدّم الـ toast) بتتوقف مع `prefers-reduced-motion`.

</div>

## أيقونات الهيدر

- يعرض زر تبديل المظهر المشترك `moon.svg` في الوضع الفاتح و`sun.svg` في الوضع الداكن. يصف اسم الزر لقارئ الشاشة الوضع الذي سينتقل إليه.
- يعرض الهيدر `bell.svg` للأعضاء المسجّلين. مرّر حالة الإشعارات غير المقروءة عبر الخاصية `hasUnreadNotifications` في `SiteHeader` لعرض `bell_n.svg` والإعلان عن وجود إشعارات غير مقروءة في اسم الرابط لقارئ الشاشة. مع صفحة الإشعارات المؤقتة الحالية، يظهر الجرس العادي افتراضيًا.
- تنطبق القواعد نفسها على هيدر سطح المكتب وقائمة الهاتف.
