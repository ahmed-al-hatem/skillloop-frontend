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
