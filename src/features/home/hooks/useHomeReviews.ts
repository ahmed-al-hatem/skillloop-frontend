import { useServicesReviews, type Review } from '@/features/reviews';
import { useSearchServices } from '@/features/services';
import { HOME_SERVICES_SEARCH, REVIEWS_COUNT, pickTopProviderServices } from '../lib/homeReviews';

/** Reviews worth showing on the landing page: with a written comment and 4 stars or more. */
const MIN_RATING = 4;
const REVIEWS_PER_SERVICE = { pageSize: 5 };
// Search three to six providers since some services have no written reviews.
const CANDIDATES_COUNT = 6;

export type HomeReview = { review: Review; serviceTitle: string };

/**
 * Real reviews for the home page, built only from documented endpoints:
 * the top-rated services (`GET /services?sort=rating`), then the newest good review of each
 * (`GET /services/{id}/reviews`). openapi.yaml has no platform-wide "testimonials" endpoint.
 */
export function useHomeReviews() {
  const services = useSearchServices(HOME_SERVICES_SEARCH);
  const candidates = pickTopProviderServices(services.data?.data ?? [], CANDIDATES_COUNT);
  const reviewQueries = useServicesReviews(
    candidates.map((s) => s.id),
    REVIEWS_PER_SERVICE,
  );

  const reviews: HomeReview[] = candidates
    .flatMap((service, i) => {
      const best = reviewQueries[i]?.data?.data.find(
        (r) => r.rating >= MIN_RATING && r.comment?.trim(),
      );
      return best ? [{ review: best, serviceTitle: service.title }] : [];
    })
    .slice(0, REVIEWS_COUNT);

  const isPending = services.isPending || reviewQueries.some((q) => q.isPending);
  // One failed service still lets the others show; fail only when nothing could load.
  const failed = [services, ...reviewQueries].find((q) => q.isError);
  const isError =
    services.isError || (reviewQueries.length > 0 && reviewQueries.every((q) => q.isError));

  const refetch = () => {
    if (services.isError) void services.refetch();
    reviewQueries.filter((q) => q.isError).forEach((q) => void q.refetch());
  };
  const isRefetching = services.isRefetching || reviewQueries.some((q) => q.isRefetching);

  return { reviews, isPending, isError, error: failed?.error, refetch, isRefetching };
}
