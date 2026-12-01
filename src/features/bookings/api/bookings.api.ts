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
