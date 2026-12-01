// Public API of the bookings feature. Other code imports ONLY from '@/features/bookings'.
// Mocks are never exported here, so fake data stays out of the production bundle.
export { BookingsTab } from './components/BookingsTab';
export {
  bookingsKeys,
  useBooking,
  useBookingCounts,
  useBookings,
  usePendingProviderCount,
  type BookingCounts,
} from './api/bookings.queries';
export {
  BookingDetailsSchema,
  BookingListItemSchema,
  BookingStatusSchema,
  type BookingAction,
  type BookingDetails,
  type BookingListItem,
  type BookingListRole,
  type BookingStatus,
} from './schemas/booking.schema';
