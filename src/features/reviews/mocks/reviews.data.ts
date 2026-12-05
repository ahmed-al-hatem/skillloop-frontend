import { seededServiceReviews } from '@/mocks/reviews';
import { ReviewSchema } from '../schemas/review.schema';

export const mockReviews = seededServiceReviews.map((review) => ReviewSchema.parse(review));
