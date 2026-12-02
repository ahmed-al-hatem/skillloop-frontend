// Public API of the reviews feature. Other code imports ONLY from '@/features/reviews'.
// Mocks are never exported here, so fake data stays out of the production bundle.
export {
  reviewsKeys,
  USER_REVIEWS_PAGE_SIZE,
  useServiceReviews,
  useServicesReviews,
  useUserReviews,
} from './api/reviews.queries';
export { ReviewItem, type ReviewItemProps } from './components/ReviewItem';
export { ReviewsTab, type ReviewsTabProps } from './components/ReviewsTab';
export {
  BookingRoleSchema,
  ReviewSchema,
  type BookingRole,
  type Review,
} from './schemas/review.schema';
