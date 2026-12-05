import type { SettingKey } from './schemas/settings.schema';

/**
 * What the settings form shows, as data (plan §10.1). The form renders one section per entry in
 * `SETTING_SECTIONS` and, inside it, every field whose key came back from `GET /admin/settings`.
 * A new key is one line here. Units follow the API (hours stay hours, plan §11.3).
 * Bounds are the contract's `minimum` / `maximum`; nothing is added on top.
 */

export type SettingSectionId =
  'points' | 'matching' | 'timers' | 'disputes' | 'limits' | 'security';

export type SettingSection = { id: SettingSectionId; title: string };

/** Section order and titles from the Settings artboard (side nav + anchored sections). */
export const SETTING_SECTIONS: readonly SettingSection[] = [
  { id: 'points', title: 'النقاط والتسعير' },
  { id: 'matching', title: 'المطابقة' },
  { id: 'timers', title: 'مؤقتات الحجز' },
  { id: 'disputes', title: 'النزاعات والتقييمات' },
  { id: 'limits', title: 'الحدود والرفع' },
  { id: 'security', title: 'الأمان' },
];

/** `integer` / `decimal`: number box · `switch`: on/off · `select`: one of `options`. */
export type SettingInput = 'integer' | 'decimal' | 'switch' | 'select';

export type SettingField = {
  key: SettingKey;
  section: SettingSectionId;
  label: string;
  hint?: string;
  input: SettingInput;
  unit?: string;
  min?: number;
  max?: number;
  /** `select` only. Values are the numbers the API takes. */
  options?: readonly { value: number; label: string }[];
  /** Object settings (multipliers): one box per part. The whole object is sent on save. */
  parts?: readonly { name: string; label: string }[];
};

const HOUR = 'ساعة';
const DAY = 'يوم';
const MINUTE = 'دقيقة';
const POINTS = 'نقطة';

type Extra = Partial<Omit<SettingField, 'key' | 'section' | 'label'>>;

/** Whole-number setting with the contract's minimum. */
const int = (
  key: SettingKey,
  section: SettingSectionId,
  label: string,
  unit: string | undefined,
  min: number,
  extra?: Extra,
): SettingField => ({ key, section, label, input: 'integer', unit, min, ...extra });

/** Multiplier object: three decimal boxes sent together. */
const multiplier = (
  key: SettingKey,
  label: string,
  parts: SettingField['parts'],
): SettingField => ({ key, section: 'points', label, input: 'decimal', unit: '×', parts });

export const SETTING_FIELDS: readonly SettingField[] = [
  int('welcome_points', 'points', 'نقاط الترحيب للعضو الجديد', POINTS, 0, {
    hint: 'تُمنح مرة واحدة عند التسجيل',
  }),
  int('pricing.min_service_points', 'points', 'أدنى سعر مسموح لأي خدمة', POINTS, 1),
  int('pricing.provider_adjust_percent', 'points', 'هامش تعديل السعر لمقدم الخدمة', '%', 0, {
    max: 100,
    hint: 'نسبة الزيادة أو النقص المسموحة على السعر المحسوب',
  }),
  multiplier('pricing.level_multiplier', 'مضاعف مستوى الخبرة', [
    { name: 'BEGINNER', label: 'مبتدئ' },
    { name: 'INTERMEDIATE', label: 'متوسط' },
    { name: 'EXPERT', label: 'خبير' },
  ]),
  multiplier('pricing.complexity_multiplier', 'مضاعف التعقيد', [
    { name: 'SIMPLE', label: 'بسيطة' },
    { name: 'MEDIUM', label: 'متوسطة' },
    { name: 'COMPLEX', label: 'معقدة' },
  ]),

  {
    key: 'matching.same_city_first',
    section: 'matching',
    label: 'إظهار الأعضاء من نفس المحافظة أولاً',
    hint: 'يؤثر على ترتيب نتائج السوق',
    input: 'switch',
  },
  int('matching.balanced_percent', 'matching', 'نسبة التبادل المتوازن', '%', 0, { max: 100 }),

  int('booking.pending_expiry_hours', 'timers', 'مهلة القبول قبل الإلغاء التلقائي', HOUR, 1),
  int('booking.auto_complete_hours', 'timers', 'تأكيد الاستلام التلقائي بعد', HOUR, 1),
  int('booking.receiver_free_cancel_hours', 'timers', 'مهلة الإلغاء المجاني للمستفيد', HOUR, 0),
  int('booking.reminder_hours_before', 'timers', 'التذكير قبل الموعد', HOUR, 1),
  int('booking.max_change_requests', 'timers', 'الحد الأقصى لطلبات التعديل', undefined, 0),
  int('booking.change_redelivery_days', 'timers', 'مهلة إعادة التسليم بعد طلب التعديل', DAY, 1),

  int('dispute.provider_response_hours', 'disputes', 'مهلة رد مقدم الخدمة', HOUR, 1),
  int('dispute.open_window_hours', 'disputes', 'مهلة فتح نزاع بعد التسليم', HOUR, 1),
  int('review.window_days', 'disputes', 'مهلة كتابة التقييم', DAY, 1),

  int('dispute.max_images', 'limits', 'صور النزاع (حد أقصى)', 'صورة', 0),
  int('upload.max_image_mb', 'limits', 'حجم الصورة (حد أقصى)', 'MB', 1),
  int('limits.max_active_services', 'limits', 'خدمات نشطة لكل عضو', 'خدمة', 1),
  int('limits.max_skills_per_kind', 'limits', 'مهارات لكل نوع', 'مهارة', 1),
  int('limits.max_links', 'limits', 'روابط الملف الشخصي', 'رابط', 1),

  {
    key: 'auth.admin_session_hours',
    section: 'security',
    label: 'مدة جلسة الأدمن',
    hint: 'بعدها تظهر صفحة «انتهت الجلسة»',
    input: 'select',
    options: [
      { value: 8, label: '8 ساعات' },
      { value: 4, label: '4 ساعات' },
      { value: 1, label: 'ساعة' },
    ],
  },
  int('auth.access_token_minutes', 'security', 'صلاحية رمز الدخول', MINUTE, 1),
  int('auth.refresh_token_days', 'security', 'مدة بقاء تسجيل الدخول', DAY, 1),
  int('auth.verify_email_hours', 'security', 'صلاحية رابط تأكيد البريد', HOUR, 1),
  int('auth.reset_password_minutes', 'security', 'صلاحية رابط استعادة كلمة المرور', MINUTE, 1),
];
