import { useQueries } from '@tanstack/react-query';
import type { PageParams } from '@/shared/api/types';
import { listServiceReviews } from './reviews.api';

export const reviewsKeys = {
  all: ['reviews'] as const,
  service: (serviceId: string, params: PageParams) =>
    [...reviewsKeys.all, 'service', serviceId, params] as const,
};

/** Reviews of several services at once (one `GET /services/{id}/reviews` per id, in parallel). */
export function useServicesReviews(serviceIds: string[], params: PageParams = {}) {
  return useQueries({
    queries: serviceIds.map((serviceId) => ({
      queryKey: reviewsKeys.service(serviceId, params),
      queryFn: () => listServiceReviews(serviceId, params),
    })),
  });
}
