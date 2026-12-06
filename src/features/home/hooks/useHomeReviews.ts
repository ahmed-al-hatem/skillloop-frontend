import { useServicesReviews, type Review } from '@/features/reviews';
import { useSearchServices } from '@/features/services';
import { HOME_SERVICES_SEARCH, REVIEWS_COUNT, pickTopProviderServices } from '../lib/homeReviews';

/** Reviews worth showing on the landing page: with a written comment and 4 stars or more. */
const MIN_RATING = 4;
const REVIEWS_PER_SERVICE = { pageSize: 5 };
// Search three to six providers since some services have no written reviews.
const CANDIDATES_COUNT = 6;
// Testimonials don't need to be fresh: coming back to the home page reuses them.
const HOME_REVIEWS_STALE_TIME = 5 * 60_000;

export type HomeReview = { review: Review; serviceTitle: string };

/**
 * Real reviews for the home page, built only from documented endpoints:
 * the top-rated services (`GET /services?sort=rating`), then the newest good review of each
 * (`GET /services/{id}/reviews`). openapi.yaml has no platform-wide "testimonials" endpoint.
 * Pass `enabled: false` until the section is near the screen, so the page load sends none of them.
 */
export function useHomeReviews({ enabled }: { enabled: boolean }) {
  const services = useSearchServices(HOME_SERVICES_SEARCH, {
    enabled,
    staleTime: HOME_REVIEWS_STALE_TIME,
  });
  const candidates = pickTopProviderServices(services.data?.data ?? [], CANDIDATES_COUNT);
  const reviewQueries = useServicesReviews(
    candidates.map((s) => s.id),
    REVIEWS_PER_SERVICE,
    { staleTime: HOME_REVIEWS_STALE_TIME },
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
