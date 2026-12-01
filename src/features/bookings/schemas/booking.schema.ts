import { z } from 'zod';
import { BookingRoleSchema } from '@/features/reviews';
import type { PageParams } from '@/shared/api/types';
import { UserSummarySchema } from '@/shared/schemas/user-summary.schema';

/* Schemas copied from openapi.yaml (components/schemas). */

const dateTime = z.iso.datetime();

/** SRS 9.2. Final statuses: DECLINED, CANCELLED, COMPLETED, RESOLVED. */
export const BookingStatusSchema = z.enum([
  'PENDING',
  'ACCEPTED',
  'DECLINED',
  'CANCELLED',
  'DELIVERED',
  'COMPLETED',
  'DISPUTED',
  'RESOLVED',
]);
export type BookingStatus = z.infer<typeof BookingStatusSchema>;

/** SESSION = live time together. DELIVERABLE = finished work handed over. */
export const BookingServiceTypeSchema = z.enum(['SESSION', 'DELIVERABLE']);
export type BookingServiceType = z.infer<typeof BookingServiceTypeSchema>;

/** An action the current user can do right now. Show buttons only for these (SRS 9.10). */
export const BookingActionSchema = z.enum([
  'ACCEPT',
  'DECLINE',
  'CANCEL',
  'SET_SCHEDULE',
  'DELIVER',
  'CONFIRM',
  'REQUEST_CHANGES',
  'DISPUTE',
  'RESPOND_TO_DISPUTE',
  'REVIEW',
]);
export type BookingAction = z.infer<typeof BookingActionSchema>;

export const CancelledBySchema = z.enum(['RECEIVER', 'PROVIDER', 'SYSTEM']);
export const ActorRoleSchema = z.enum(['RECEIVER', 'PROVIDER', 'SYSTEM', 'ADMIN']);

/** `role` query of `GET /bookings`: receiver = "I booked", provider = "Booked from me". */
export const BookingListRoleSchema = z.enum(['receiver', 'provider']);
export type BookingListRole = z.infer<typeof BookingListRoleSchema>;

/** `BookingListItem`: one row of `GET /bookings`. */
export const BookingListItemSchema = z.object({
  id: z.string(),
  status: BookingStatusSchema,
  myRole: BookingRoleSchema,
  serviceId: z.string(),
  serviceTitle: z.string(),
  serviceType: BookingServiceTypeSchema,
  pricePoints: z.number().int(),
  otherParty: UserSummarySchema,
  /** Session agreed date. */
  scheduledAt: dateTime.nullable(),
  /** Deliverable deadline. */
  dueAt: dateTime.nullable(),
  /** PENDING only: auto-cancel time. */
  expiresAt: dateTime.nullable(),
  /** DELIVERED only: auto-complete time. */
  autoCompleteAt: dateTime.nullable(),
  createdAt: dateTime,
  updatedAt: dateTime,
});
export type BookingListItem = z.infer<typeof BookingListItemSchema>;

/** `OtherParty`: phone and WhatsApp are null unless ACCEPTED, DELIVERED or DISPUTED (BOOK-09). */
export const OtherPartySchema = UserSummarySchema.extend({
  phone: z.string().nullable(),
  whatsappUrl: z.url().nullable(),
});
export type OtherParty = z.infer<typeof OtherPartySchema>;

/** `BookingEvent`: one line of the booking history (BOOK-15). */
export const BookingEventSchema = z.object({
  id: z.string(),
  /** CREATED, ACCEPTED, DECLINED, CANCELLED, EXPIRED, SCHEDULE_SET, DELIVERED, … */
  action: z.string(),
  fromStatus: BookingStatusSchema.nullable(),
  toStatus: BookingStatusSchema,
  actorRole: ActorRoleSchema,
  actor: UserSummarySchema.nullable(),
  note: z.string().nullable(),
  createdAt: dateTime,
});
export type BookingEvent = z.infer<typeof BookingEventSchema>;

/** `BookingDetails` (= `BookingCore` + the member's side): `GET /bookings/{id}`. */
export const BookingDetailsSchema = z.object({
  id: z.string(),
  status: BookingStatusSchema,
  serviceId: z.string(),
  serviceTitle: z.string(),
  serviceType: BookingServiceTypeSchema,
  categoryId: z.string(),
  durationMinutes: z.number().int().nullable(),
  deliveryDays: z.number().int().nullable(),
  pricePoints: z.number().int(),
  /** The receiver's request note. */
  note: z.string(),
  scheduledAt: dateTime.nullable(),
  dueAt: dateTime.nullable(),
  deliveryNote: z.string().nullable(),
  deliveryLinks: z.array(z.url()).max(5),
  changeRequestsCount: z.number().int().min(0).max(2),
  lastChangeRequestNote: z.string().nullable(),
  declineReason: z.string().nullable(),
  cancelledBy: CancelledBySchema.nullable(),
  cancelReason: z.string().nullable(),
  expiresAt: dateTime.nullable(),
  autoCompleteAt: dateTime.nullable(),
  acceptedAt: dateTime.nullable(),
  deliveredAt: dateTime.nullable(),
  completedAt: dateTime.nullable(),
  cancelledAt: dateTime.nullable(),
  createdAt: dateTime,
  updatedAt: dateTime,
  myRole: BookingRoleSchema,
  otherParty: OtherPartySchema,
  allowedActions: z.array(BookingActionSchema),
  disputeId: z.string().nullable(),
  myReviewSubmitted: z.boolean(),
  /** Oldest first. */
  events: z.array(BookingEventSchema),
});
export type BookingDetails = z.infer<typeof BookingDetailsSchema>;

/** `note` limits of `CreateBookingRequest`. */
export const BOOKING_NOTE_MIN = 10;
export const BOOKING_NOTE_MAX = 500;

/** `CreateBookingRequest`: body of `POST /bookings`. */
export const CreateBookingRequestSchema = z.object({
  /** An ACTIVE service of another member. */
  serviceId: z.string().min(1),
  /** What the receiver needs and when they are free. */
  note: z
    .string()
    .trim()
    .min(BOOKING_NOTE_MIN, `اكتب ${BOOKING_NOTE_MIN} أحرف على الأقل.`)
    .max(BOOKING_NOTE_MAX, `الحد الأقصى ${BOOKING_NOTE_MAX} حرف.`),
});
export type CreateBookingRequest = z.infer<typeof CreateBookingRequestSchema>;

/** The booking form: the member types only the note. */
export const BookingNoteFormSchema = CreateBookingRequestSchema.pick({ note: true });
export type BookingNoteForm = z.infer<typeof BookingNoteFormSchema>;

/** Query of `GET /bookings`. */
export type ListBookingsParams = PageParams & {
  role?: BookingListRole;
  status?: BookingStatus;
};
