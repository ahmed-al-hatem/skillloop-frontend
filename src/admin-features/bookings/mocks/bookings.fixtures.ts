import { adminBookings } from '@/mocks/admin-bookings';
import { AdminBookingDetailsSchema } from '../schemas/booking.schema';

export const bookingFixtures = adminBookings.map((booking) =>
  AdminBookingDetailsSchema.parse(booking),
);
