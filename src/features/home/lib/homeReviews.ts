import type { SearchServicesParams, ServiceCard } from '@/features/services';

/** Review cards shown on the home page. */
export const REVIEWS_COUNT = 3;

/**
 * Top-rated services to look for reviews in. More than `REVIEWS_COUNT`, because some services
 * have no review worth showing.
 */
const CANDIDATES_COUNT = 6;

/** The home reviews' search: top-rated active services (`GET /services?sort=rating`). */
export const REVIEWS_SEARCH: SearchServicesParams = { sort: 'rating', pageSize: 20 };

/** First service of each provider (the list is sorted by rating), so one provider appears once. */
export function pickReviewCandidates(services: ServiceCard[]) {
  const seen = new Set<string>();
  return services
    .filter((s) => !seen.has(s.provider.id) && seen.add(s.provider.id))
    .slice(0, CANDIDATES_COUNT);
}
