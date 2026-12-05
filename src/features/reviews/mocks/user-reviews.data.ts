import { people } from '@/mocks/people';
import { seededReviews } from '@/mocks/reviews';
import { mockServices } from '@/mocks/services';
import { ReviewSchema, type Review } from '../schemas/review.schema';

export const mockUserReviews: Record<string, Review[]> = {};
for (const seed of seededReviews) {
  const review = ReviewSchema.parse(seed);
  const providerId = mockServices.find(({ id }) => id === review.serviceId)?.provider.id;
  const reviewedId = review.reviewerRole === 'PROVIDER' ? people.member.id : providerId;
  if (reviewedId) (mockUserReviews[reviewedId] ??= []).push(review);
}
