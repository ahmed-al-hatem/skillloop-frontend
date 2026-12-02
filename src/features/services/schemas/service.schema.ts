import { z } from 'zod';
import { CategorySchema } from '@/features/categories';
import type { PageParams } from '@/shared/api/types';
import { UserSummarySchema } from '@/shared/schemas/user-summary.schema';

/* Schemas copied from openapi.yaml (components/schemas). */

export const ServiceTypeSchema = z.enum(['SESSION', 'DELIVERABLE']);
export type ServiceType = z.infer<typeof ServiceTypeSchema>;

export const SessionLevelSchema = z.enum(['BEGINNER', 'INTERMEDIATE', 'EXPERT']);
export type SessionLevel = z.infer<typeof SessionLevelSchema>;

export const ComplexitySchema = z.enum(['SIMPLE', 'MEDIUM', 'COMPLEX']);
export type Complexity = z.infer<typeof ComplexitySchema>;

export const SessionModeSchema = z.enum(['ONLINE', 'IN_PERSON', 'BOTH']);
export type SessionMode = z.infer<typeof SessionModeSchema>;

/** `ServiceCard`: short service info for lists. Session fields are null for deliverables and vice versa. */
export const ServiceCardSchema = z.object({
  id: z.string(),
  title: z.string(),
  type: ServiceTypeSchema,
  category: CategorySchema,
  customCategoryName: z.string().nullable(),
  durationMinutes: z.number().int().nullable(),
  level: SessionLevelSchema.nullable(),
  mode: SessionModeSchema.nullable(),
  deliveryDays: z.number().int().nullable(),
  complexity: ComplexitySchema.nullable(),
  pricePoints: z.number().int(),
  ratingAvg: z.number(),
  ratingCount: z.number().int(),
  completedCount: z.number().int(),
  provider: UserSummarySchema,
});
export type ServiceCard = z.infer<typeof ServiceCardSchema>;

export const ServiceStatusSchema = z.enum(['ACTIVE', 'PAUSED', 'ARCHIVED']);
export type ServiceStatus = z.infer<typeof ServiceStatusSchema>;

/** `Service` (`GET /services/{id}`): `ServiceCard` + description, status and dates. */
export const ServiceSchema = ServiceCardSchema.extend({
  description: z.string(),
  /** Only ACTIVE services can be booked. Paused / archived ones still open from old links. */
  status: ServiceStatusSchema,
  /** What the pricing formula suggested. For admins; not shown to members. */
  suggestedPoints: z.number().int(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});
export type Service = z.infer<typeof ServiceSchema>;

/**
 * `CreateServiceResponse` (`POST /services`): the service plus the gift points this request gave
 * (`FIRST_SERVICE_BONUS`, 3.8): 80 for the first published service, else 0 (7.7).
 */
export const CreateServiceResponseSchema = ServiceSchema.extend({
  giftPoints: z.number().int().min(0),
});
export type CreateServiceResponse = z.infer<typeof CreateServiceResponseSchema>;

export const ServiceSortSchema = z.enum(['rating', 'newest', 'price_asc', 'price_desc']);
export type ServiceSort = z.infer<typeof ServiceSortSchema>;

/** Query parameters of `GET /services` (all optional). */
export type SearchServicesParams = PageParams & {
  q?: string;
  categoryId?: string;
  type?: ServiceType;
  level?: SessionLevel;
  complexity?: Complexity;
  mode?: SessionMode;
  minPrice?: number;
  maxPrice?: number;
  sort?: ServiceSort;
};
