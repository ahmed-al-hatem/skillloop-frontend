import type { SearchServicesParams, ServiceCard } from '@/features/services';

export const FEATURED_COUNT = 3;

/**
 * The home page's "featured" search: top-rated active services (`GET /services?sort=rating`).
 * The providers and reviews sections use this same object, so they share one cached request.
 */
export const FEATURED_SEARCH: SearchServicesParams = { sort: 'rating', pageSize: 20 };

/** First service of each provider (the list is sorted by rating), for the top providers. */
export function pickFeaturedServices(services: ServiceCard[]) {
  const seen = new Set<string>();
  return services
    .filter((s) => !seen.has(s.provider.id) && seen.add(s.provider.id))
    .slice(0, FEATURED_COUNT);
}
