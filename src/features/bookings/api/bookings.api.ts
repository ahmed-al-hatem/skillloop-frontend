import { api } from '@/shared/api/client';
import { paginatedSchema, type Paginated } from '@/shared/api/types';
import {
  BookingDetailsSchema,
  BookingListItemSchema,
  type BookingDetails,
  type BookingListItem,
  type ListBookingsParams,
} from '../schemas/booking.schema';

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
