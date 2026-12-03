import { ReviewSchema, type Review } from '@/features/reviews';
import { api, ApiRequestError } from '@/shared/api/client';
import { paginatedSchema, type Paginated } from '@/shared/api/types';
import {
  BookingDetailsSchema,
  BookingListItemSchema,
  CreateBookingRequestSchema,
  type BookingDetails,
  type BookingListItem,
  type CreateBookingRequest,
  type ListBookingsParams,
} from '../schemas/booking.schema';
import {
  DisputeSchema,
  type Dispute,
  type DisputeForm,
  type ReviewForm,
} from '../schemas/review-dispute.schema';

/**
 * Frontend-only code: the server answered 2xx but the body is not a `BookingDetails`.
 * The booking may exist, so the UI must not offer a blind retry.
 */
export const UNEXPECTED_RESPONSE = 'UNEXPECTED_RESPONSE';

/** `GET /bookings` — my bookings, newest first. `role` picks the side, `status` filters. */
export async function listBookings(
  params: ListBookingsParams = {},
): Promise<Paginated<BookingListItem>> {
  const res = await api.get('/bookings', { params });
  return paginatedSchema(BookingListItemSchema).parse(res.data);
}

/** `GET /bookings/{id}` — details, history, the other side and `allowedActions`. */
export async function getBooking(id: string): Promise<BookingDetails> {
  const res = await api.get(`/bookings/${id}`);
  return BookingDetailsSchema.parse(res.data);
}

/**
 * `POST /bookings` — books a service and holds its price from the receiver's points.
 * Returns the new booking (`201`, status `PENDING`). Failures are `ApiRequestError`s with the
 * contract's codes, plus `UNEXPECTED_RESPONSE` when a success body doesn't match the contract.
 */
export async function createBooking(body: CreateBookingRequest): Promise<BookingDetails> {
  const res = await api.post('/bookings', CreateBookingRequestSchema.parse(body));
  const booking = BookingDetailsSchema.safeParse(res.data);
  if (!booking.success) {
    throw new ApiRequestError({
      code: UNEXPECTED_RESPONSE,
      status: res.status,
      message: 'The booking response does not match the API contract.',
    });
  }
  return booking.data;
}

/** Booking actions that change the status. Each one returns the updated `BookingDetails`. */
export type BookingActionRequest =
  | { action: 'accept' | 'confirm' }
  | { action: 'decline' | 'cancel'; body?: { reason?: string } }
  | { action: 'schedule'; body: { scheduledAt: string } }
  | { action: 'deliver'; body?: { note?: string; links?: string[] } }
  | { action: 'request-changes'; body: { note: string } };

/** `POST /bookings/{id}/{accept|decline|cancel|schedule|deliver|request-changes|confirm}`. */
export async function runBookingAction(
  id: string,
  request: BookingActionRequest,
): Promise<BookingDetails> {
  const body = 'body' in request ? (request.body ?? {}) : undefined;
  const res = await api.post(`/bookings/${id}/${request.action}`, body);
  return BookingDetailsSchema.parse(res.data);
}

/** `POST /bookings/{id}/review` — once per side, COMPLETED or RESOLVED, within 2 days (product decision; the backend default is 14 until changed). */
export async function createReview(id: string, body: ReviewForm): Promise<Review> {
  const res = await api.post(`/bookings/${id}/review`, {
    rating: body.rating,
    ...(body.comment ? { comment: body.comment } : {}),
  });
  return ReviewSchema.parse(res.data);
}

/** `POST /bookings/{id}/dispute` (multipart) — receiver opens a dispute; points stay frozen. */
export async function openDispute(id: string, body: DisputeForm): Promise<Dispute> {
  const form = new FormData();
  form.append('reason', body.reason);
  form.append('description', body.description);
  body.images.forEach((file) => form.append('images', file));
  // The client defaults to JSON; multipart lets the browser add the boundary.
  const res = await api.post(`/bookings/${id}/dispute`, form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return DisputeSchema.parse(res.data);
}
