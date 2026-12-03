import type { SearchServicesParams, ServiceCard } from '@/features/services';

/** Review cards shown on the home page. */
export const REVIEWS_COUNT = 3;

/** Top-rated active services for the home page (`GET /services?sort=rating`). */
export const HOME_SERVICES_SEARCH: SearchServicesParams = { sort: 'rating', pageSize: 20 };

/** First service of each provider (the list is sorted by rating), so one provider appears once. */
export function pickTopProviderServices(services: ServiceCard[], limit: number) {
  const seen = new Set<string>();
  return services
    .filter((s) => !seen.has(s.provider.id) && seen.add(s.provider.id))
    .slice(0, limit);
}
