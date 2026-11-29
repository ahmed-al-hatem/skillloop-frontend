import { z } from 'zod';
import { UserSummarySchema } from '@/shared/schemas/user-summary.schema';

/* Schemas copied from openapi.yaml (components/schemas). */

/** The side of the booking. RECEIVER pays, PROVIDER earns. */
export const BookingRoleSchema = z.enum(['RECEIVER', 'PROVIDER']);
export type BookingRole = z.infer<typeof BookingRoleSchema>;

/** `Review`: a 1-5 star review left after a booking ends. */
export const ReviewSchema = z.object({
  id: z.string(),
  bookingId: z.string(),
  serviceId: z.string(),
  reviewerRole: BookingRoleSchema,
  reviewer: UserSummarySchema,
  rating: z.number().int().min(1).max(5),
  comment: z.string().nullable(),
  createdAt: z.iso.datetime(),
});
export type Review = z.infer<typeof ReviewSchema>;
