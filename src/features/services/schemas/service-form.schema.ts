import { z } from 'zod';
import {
  DELIVERY_DAYS_MAX,
  DELIVERY_DAYS_MIN,
  SERVICE_DESCRIPTION_MAX,
  SERVICE_DESCRIPTION_MIN,
  SERVICE_TITLE_MAX,
  SERVICE_TITLE_MIN,
  SessionDurationSchema,
  type CreateServiceRequest,
  type UpdateServiceRequest,
} from './service-request.schema';
import {
  ComplexitySchema,
  ServiceTypeSchema,
  SessionLevelSchema,
  SessionModeSchema,
  type Service,
} from './service.schema';

/**
 * The service wizard's form (plan 1.10, §2.1 #3–#4): contract limits (title 5–100, description
 * 20–2000) and the fields `CreateServiceRequest` requires for each type. «أخرى» needs
 * `customCategoryName` and the price must be inside the quote's range: the wizard checks both,
 * since only it knows the category and the quote.
 */
export const ServiceFormSchema = z
  .object({
    type: ServiceTypeSchema,
    categoryId: z.string().min(1, 'اختر تصنيفاً'),
    customCategoryName: z.string().trim(),
    title: z
      .string()
      .trim()
      .min(1, 'اكتب عنواناً للخدمة')
      .min(SERVICE_TITLE_MIN, `العنوان ${SERVICE_TITLE_MIN} أحرف على الأقل`)
      .max(SERVICE_TITLE_MAX, `العنوان ${SERVICE_TITLE_MAX} حرف كحد أقصى`),
    description: z
      .string()
      .trim()
      .min(1, 'صف الخدمة باختصار')
      .min(SERVICE_DESCRIPTION_MIN, `الوصف ${SERVICE_DESCRIPTION_MIN} حرفاً على الأقل`)
      .max(SERVICE_DESCRIPTION_MAX, `الوصف ${SERVICE_DESCRIPTION_MAX} حرف كحد أقصى`),
    durationMinutes: SessionDurationSchema.optional(),
    level: SessionLevelSchema.optional(),
    mode: SessionModeSchema.optional(),
    deliveryDays: z
      .number({ error: 'حدّد أيام التسليم' })
      .int('رقم صحيح فقط')
      .min(DELIVERY_DAYS_MIN, `يوم واحد على الأقل`)
      .max(DELIVERY_DAYS_MAX, `${DELIVERY_DAYS_MAX} يوماً كحد أقصى`)
      .optional(),
    complexity: ComplexitySchema.optional(),
    pricePoints: z.number({ error: 'حدّد السعر' }).int('رقم صحيح فقط').min(1, 'حدّد السعر'),
  })
  .superRefine((values, ctx) => {
    const missing = (path: string, message: string) =>
      ctx.addIssue({ code: 'custom', path: [path], message });
    if (values.type === 'SESSION') {
      if (!values.durationMinutes) missing('durationMinutes', 'اختر مدة الجلسة');
      if (!values.level) missing('level', 'اختر مستواك في هذه المهارة');
      if (!values.mode) missing('mode', 'اختر طريقة الجلسة');
    } else {
      if (values.deliveryDays === undefined) missing('deliveryDays', 'حدّد أيام التسليم');
      if (!values.complexity) missing('complexity', 'اختر حجم العمل');
    }
  });
export type ServiceFormValues = z.infer<typeof ServiceFormSchema>;

/** Fields checked before leaving each step (react-hook-form `trigger`). */
export const STEP_FIELDS: Record<1 | 2 | 3, readonly (keyof ServiceFormValues)[]> = {
  1: ['type'],
  2: [
    'categoryId',
    'customCategoryName',
    'title',
    'description',
    'durationMinutes',
    'level',
    'mode',
    'deliveryDays',
    'complexity',
  ],
  3: ['pricePoints'],
};

/** The form's starting values: empty for a new service, the service's own for an edit. */
export function toFormValues(service?: Service): Partial<ServiceFormValues> {
  if (!service) return { categoryId: '', customCategoryName: '', title: '', description: '' };
  return {
    type: service.type,
    categoryId: service.category.id,
    customCategoryName: service.customCategoryName ?? '',
    title: service.title,
    description: service.description,
    durationMinutes: (service.durationMinutes as 60 | 120 | null) ?? undefined,
    level: service.level ?? undefined,
    mode: service.mode ?? undefined,
    deliveryDays: service.deliveryDays ?? undefined,
    complexity: service.complexity ?? undefined,
    pricePoints: service.pricePoints,
  };
}

/** `POST /services` body: only the chosen type's fields (the other type's must be empty). */
export function toCreateRequest(values: ServiceFormValues, isOther: boolean): CreateServiceRequest {
  const base = {
    categoryId: values.categoryId,
    customCategoryName: isOther ? values.customCategoryName : undefined,
    title: values.title,
    description: values.description,
    type: values.type,
    pricePoints: values.pricePoints,
  };
  return values.type === 'SESSION'
    ? { ...base, durationMinutes: values.durationMinutes, level: values.level, mode: values.mode }
    : { ...base, deliveryDays: values.deliveryDays, complexity: values.complexity };
}

/** `PATCH /services/{id}` body: only what changed (`type` can't change, SRV-05). */
export function toUpdateRequest(
  values: ServiceFormValues,
  service: Service,
  isOther: boolean,
): UpdateServiceRequest {
  const next = toCreateRequest(values, isOther);
  const before = toCreateRequest(
    toFormValues(service) as ServiceFormValues,
    service.category.isOther,
  );
  const changed: UpdateServiceRequest = {};
  for (const key of Object.keys(next) as (keyof typeof next)[]) {
    if (key === 'type' || next[key] === undefined || next[key] === before[key]) continue;
    Object.assign(changed, { [key]: next[key] });
  }
  return changed;
}
