/**
 * All Arabic copy of the auth screens (plan §3), in one place so the tone and wording are easy to
 * change and to move to i18n later. Simplified Modern Standard Arabic; the brand is always
 * written "SkillLoop". Values with a number or an email are split so the page can wrap that part
 * in `<Ltr>` / `<PointsAmount>`.
 */
export const authStrings = {
  common: {
    loading: 'جارٍ التحميل…',
    emailLabel: 'البريد الإلكتروني',
    emailPlaceholder: 'name@example.com',
    passwordLabel: 'كلمة المرور',
    passwordHint: '8 أحرف على الأقل، فيها حرف ورقم',
    backToLogin: 'العودة إلى تسجيل الدخول',
    unexpectedError: 'حدث خطأ غير متوقع. حاول مرة أخرى.',
  },
  layout: {
    headline: 'تعلّم مهارة، وعلّم مهارة.',
    body: 'بادل خبرتك بنقاط بدل المال، واحجز بنقاطك خدمات من أعضاء موثّقين.',
  },
  login: {
    title: 'أهلاً بعودتك',
    subtitle: 'سجّل دخولك لتتابع حجوزاتك ونقاطك.',
    forgotPassword: 'نسيت كلمة المرور؟',
    submit: 'تسجيل الدخول',
    noAccount: 'ليس لديك حساب؟',
    registerLink: 'أنشئ حساباً',
  },
  register: {
    title: 'أنشئ حسابك في SkillLoop',
    subtitle: 'دقيقتان وتبدأ. بعد توثيق بريدك تصلك نقاط ترحيبية.',
    fullNameLabel: 'الاسم الكامل',
    phoneLabel: 'رقم الهاتف',
    passwordConfirmationLabel: 'تأكيد كلمة المرور',
    submit: 'إنشاء حساب',
    haveAccount: 'لديك حساب؟',
    loginLink: 'سجّل دخولك',
  },
  checkEmail: {
    title: 'تحقق من بريدك',
    sentTo: 'أرسلنا رابط التوثيق إلى',
    validFor: 'الرابط صالح لمدة 24 ساعة.',
    notReceived: 'لم يصلك الرابط؟',
    spamHint: 'تحقق من مجلد الرسائل غير المرغوب فيها، أو اطلب رابطاً جديداً.',
    resend: 'أرسل رابطاً جديداً',
    resendIn: (seconds: number) => `أرسل رابطاً جديداً بعد ${seconds} ث`,
    resent: 'أرسلنا رابطاً جديداً إلى بريدك.',
    otherAccount: 'التسجيل بحساب آخر',
  },
  verifyEmail: {
    verifying: 'جارٍ توثيق بريدك…',
    successTitle: 'تم توثيق بريدك',
    successSignedIn: 'أصبح بإمكانك إنشاء الخدمات وحجزها.',
    successGuest: 'سجّل دخولك لتبدأ استخدام حسابك.',
    continue: 'المتابعة إلى الرئيسية',
    login: 'تسجيل الدخول',
    invalidTitle: 'الرابط منتهي أو مستخدم',
    invalidSignedIn: 'اطلب رابطاً جديداً وسنرسله إلى بريدك.',
    invalidGuest: 'سجّل دخولك لنرسل لك رابطاً جديداً.',
    requestNewLink: 'اطلب رابطاً جديداً',
    failedTitle: 'تعذّر توثيق بريدك',
    missingTitle: 'رابط غير صالح',
    missingToken: 'رابط التوثيق غير مكتمل. افتح الرابط من البريد مرة أخرى.',
  },
  welcome: {
    title: 'أهلاً بك في SkillLoop',
    pointsLabel: 'نقاطك الترحيبية',
    body: 'استخدمها لحجز أول خدمة.',
    cta: 'ابدأ استكشاف الخدمات',
  },
  forgotPassword: {
    title: 'نسيت كلمة المرور؟',
    subtitle: 'أدخل بريدك وسنرسل لك رابطاً لتعيين كلمة مرور جديدة.',
    submit: 'أرسل الرابط',
    sentTitle: 'تحقق من بريدك',
    sent: 'إذا كان هناك حساب بهذا البريد، فقد أرسلنا إليه رابطاً صالحاً لمدة 60 دقيقة.',
  },
  resetPassword: {
    title: 'اختر كلمة مرور جديدة',
    passwordLabel: 'كلمة المرور الجديدة',
    passwordConfirmationLabel: 'تأكيد كلمة المرور',
    submit: 'احفظ كلمة المرور',
    subtitle: 'بعد الحفظ نُخرجك من كل أجهزتك، فسجّل دخولك بكلمة المرور الجديدة.',
    success: 'تغيّرت كلمة المرور. سجّل دخولك من جديد.',
    missingTitle: 'الرابط غير مكتمل',
    missingToken: 'رابط تعيين كلمة المرور غير مكتمل. اطلب رابطاً جديداً.',
    expiredTitle: 'الرابط منتهي أو مستخدم',
    expired: 'رابط تعيين كلمة المرور صالح لمدة 60 دقيقة ولمرة واحدة. اطلب رابطاً جديداً.',
    requestNewLink: 'اطلب رابطاً جديداً',
  },
  addPhone: {
    title: 'أضف رقم هاتفك',
    why: 'نستخدم رقمك للتواصل عبر واتساب بعد قبول الحجز، وبه تحصل على نقاطك الترحيبية.',
    submit: 'احفظ الرقم',
  },
  loginRequired: {
    title: 'سجّل دخولك لتكمل الحجز',
    body: 'حسابك يحفظ حجوزاتك ونقاطك.',
    login: 'تسجيل الدخول',
    register: 'إنشاء حساب',
    close: 'إغلاق',
  },
  /** Toast buttons for the 403s of protected actions (`useProtectedActionError`). */
  protectedAction: {
    verifyEmail: 'وثّق بريدك',
    addPhone: 'أضف رقمك',
  },
  banner: {
    verifyEmail: 'وثّق بريدك لتتمكن من إنشاء الخدمات والحجز.',
    // Links to the check-email page, which owns the resend button and its cooldown.
    verifyEmailAction: 'توثيق البريد',
    addPhone: 'أضف رقم هاتفك لتحصل على نقاطك الترحيبية.',
    addPhoneAction: 'إضافة',
  },
} as const;

/** Arabic messages for the auth error codes of `openapi.yaml` (plan §2, items 8, 13, 14). */
const AUTH_ERROR_MESSAGES: Record<string, string> = {
  // Never say which of the two is wrong (AUTH-R3).
  INVALID_CREDENTIALS: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
  ACCOUNT_SUSPENDED: 'حسابك موقوف. تواصل معنا إذا كنت تعتقد أن هذا خطأ.',
  NETWORK_ERROR: 'تعذّر الاتصال بالخادم. تحقق من اتصالك وحاول مرة أخرى.',
  RATE_LIMITED: 'محاولات كثيرة. حاول مرة أخرى بعد قليل.',
  EMAIL_TAKEN: 'هذا البريد مسجّل مسبقاً.',
  PHONE_TAKEN: 'رقم الهاتف هذا مسجّل مسبقاً.',
  INVALID_TOKEN: 'الرابط منتهي أو مستخدم.',
  ALREADY_EXISTS: 'بريدك موثّق مسبقاً.',
  EMAIL_NOT_VERIFIED: 'وثّق بريدك أولاً لتتمكن من هذا الإجراء.',
  PHONE_REQUIRED: 'أضف رقم هاتفك أولاً لتتمكن من هذا الإجراء.',
};

/**
 * The message to show for an auth error `code`. Unknown codes fall back to the server's own
 * message (`ApiRequestError.message`), then to a generic one.
 */
export function getAuthErrorMessage(code: string, serverMessage?: string) {
  return AUTH_ERROR_MESSAGES[code] ?? (serverMessage || authStrings.common.unexpectedError);
}
