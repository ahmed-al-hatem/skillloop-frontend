import { z } from 'zod';
import {
  ComplexitySchema,
  ServiceStatusSchema,
  ServiceTypeSchema,
  SessionLevelSchema,
  SessionModeSchema,
  type Complexity,
  type SessionLevel,
} from './service.schema';

/* Request bodies and the price quote, copied from openapi.yaml (components/schemas). */

/* Field rules from `CreateServiceRequest` / `UpdateServiceRequest`. */
export const SERVICE_TITLE_MIN = 5;
export const SERVICE_TITLE_MAX = 100;
export const SERVICE_DESCRIPTION_MIN = 20;
export const SERVICE_DESCRIPTION_MAX = 2000;
export const CUSTOM_CATEGORY_MIN = 2;
export const CUSTOM_CATEGORY_MAX = 50;
export const DELIVERY_DAYS_MIN = 1;
export const DELIVERY_DAYS_MAX = 30;
/** Session lengths in minutes (setting `services.session_durations`). */
export const SESSION_DURATIONS = [60, 120] as const;
/** Most ACTIVE services one member can have (`SRV-10`). The server answers `LIMIT_REACHED`. */
export const MAX_ACTIVE_SERVICES = 10;

export const SessionDurationSchema = z.union([z.literal(60), z.literal(120)]);
export type SessionDuration = z.infer<typeof SessionDurationSchema>;

const fields = {
  categoryId: z.string().min(1, 'اختر التصنيف'),
  /** Required only when the category is 'Other'. */
  customCategoryName: z
    .string()
    .trim()
    .min(CUSTOM_CATEGORY_MIN, `اسم التصنيف ${CUSTOM_CATEGORY_MIN} أحرف على الأقل`)
    .max(CUSTOM_CATEGORY_MAX, `اسم التصنيف ${CUSTOM_CATEGORY_MAX} حرفاً كحد أقصى`),
  title: z
    .string()
    .trim()
    .min(SERVICE_TITLE_MIN, `العنوان ${SERVICE_TITLE_MIN} أحرف على الأقل`)
    .max(SERVICE_TITLE_MAX, `العنوان ${SERVICE_TITLE_MAX} حرف كحد أقصى`),
  description: z
    .string()
    .trim()
    .min(SERVICE_DESCRIPTION_MIN, `الوصف ${SERVICE_DESCRIPTION_MIN} حرفاً على الأقل`)
    .max(SERVICE_DESCRIPTION_MAX, `الوصف ${SERVICE_DESCRIPTION_MAX} حرف كحد أقصى`),
  durationMinutes: SessionDurationSchema,
  level: SessionLevelSchema,
  mode: SessionModeSchema,
  deliveryDays: z
    .number()
    .int()
    .min(DELIVERY_DAYS_MIN, `مدة التسليم ${DELIVERY_DAYS_MIN} يوم على الأقل`)
    .max(DELIVERY_DAYS_MAX, `مدة التسليم ${DELIVERY_DAYS_MAX} يوماً كحد أقصى`),
  complexity: ComplexitySchema,
  pricePoints: z.number().int().min(1, 'أدخل السعر'),
};

/** Fields each type needs; the other type's fields must be empty (openapi `CreateServiceRequest`). */
const TYPE_FIELDS = {
  SESSION: ['durationMinutes', 'level', 'mode'],
  DELIVERABLE: ['deliveryDays', 'complexity'],
} as const;

/** `CreateServiceRequest` body of `POST /services`. */
export const CreateServiceRequestSchema = z
  .object({
    categoryId: fields.categoryId,
    customCategoryName: fields.customCategoryName.optional(),
    title: fields.title,
    description: fields.description,
    type: ServiceTypeSchema,
    durationMinutes: fields.durationMinutes.optional(),
    level: fields.level.optional(),
    mode: fields.mode.optional(),
    deliveryDays: fields.deliveryDays.optional(),
    complexity: fields.complexity.optional(),
    pricePoints: fields.pricePoints,
  })
  .superRefine((body, ctx) => {
    const other = body.type === 'SESSION' ? 'DELIVERABLE' : 'SESSION';
    for (const field of TYPE_FIELDS[body.type]) {
      if (body[field] === undefined)
        ctx.addIssue({ code: 'custom', path: [field], message: 'مطلوب' });
    }
    for (const field of TYPE_FIELDS[other]) {
      if (body[field] !== undefined) {
        ctx.addIssue({ code: 'custom', path: [field], message: 'لا ينطبق على هذا النوع' });
      }
    }
  });
export type CreateServiceRequest = z.infer<typeof CreateServiceRequestSchema>;

/**
 * `UpdateServiceRequest` body of `PATCH /services/{id}`: only the fields to change.
 * `type` cannot change (`SRV-05`); the server re-checks the price when a pricing field changes.
 */
export const UpdateServiceRequestSchema = z
  .object({
    categoryId: fields.categoryId,
    customCategoryName: fields.customCategoryName,
    title: fields.title,
    description: fields.description,
    durationMinutes: fields.durationMinutes,
    level: fields.level,
    mode: fields.mode,
    deliveryDays: fields.deliveryDays,
    complexity: fields.complexity,
    pricePoints: fields.pricePoints,
  })
  .partial();
export type UpdateServiceRequest = z.infer<typeof UpdateServiceRequestSchema>;

/** `ServiceStatusRequest` body of `PATCH /services/{id}/status`. «حذف» in the UI = `ARCHIVED`. */
export const ServiceStatusRequestSchema = z.object({ status: ServiceStatusSchema });
export type ServiceStatusRequest = z.infer<typeof ServiceStatusRequestSchema>;

/** `PriceQuote` of `GET /pricing/quote`. The price input is limited to `minAllowed`–`maxAllowed`. */
export const PriceQuoteSchema = z.object({
  suggested: z.number().int(),
  minAllowed: z.number().int(),
  maxAllowed: z.number().int(),
  categoryMin: z.number().int(),
  categoryMax: z.number().int(),
});
export type PriceQuote = z.infer<typeof PriceQuoteSchema>;

/** Query of `GET /pricing/quote`: sessions send `durationMinutes` + `level`, deliverables `complexity`. */
export type PriceQuoteParams =
  | { categoryId: string; type: 'SESSION'; durationMinutes: SessionDuration; level: SessionLevel }
  | { categoryId: string; type: 'DELIVERABLE'; complexity: Complexity };
