// Public API of the reviews feature. Other code imports ONLY from '@/features/reviews'.
// Mocks are never exported here, so fake data stays out of the production bundle.
export { reviewsKeys, useServiceReviews, useServicesReviews } from './api/reviews.queries';
export {
  BookingRoleSchema,
  ReviewSchema,
  type BookingRole,
  type Review,
} from './schemas/review.schema';
