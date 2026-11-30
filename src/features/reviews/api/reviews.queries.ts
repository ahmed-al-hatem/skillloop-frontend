import { useInfiniteQuery, useQueries } from '@tanstack/react-query';
import type { PageParams } from '@/shared/api/types';
import { listServiceReviews } from './reviews.api';

export const reviewsKeys = {
  all: ['reviews'] as const,
  service: (serviceId: string, params: PageParams) =>
    [...reviewsKeys.all, 'service', serviceId, params] as const,
  servicePages: (serviceId: string, pageSize: number) =>
    [...reviewsKeys.all, 'service', serviceId, 'pages', pageSize] as const,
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

/** Reviews of one service, newest first, loaded `pageSize` at a time ("عرض المزيد"). */
export function useServiceReviews(serviceId: string | undefined, pageSize: number) {
  return useInfiniteQuery({
    queryKey: reviewsKeys.servicePages(serviceId ?? '', pageSize),
    queryFn: ({ pageParam }) => listServiceReviews(serviceId ?? '', { page: pageParam, pageSize }),
    initialPageParam: 1,
    getNextPageParam: ({ meta }) =>
      meta.page * meta.pageSize < meta.total ? meta.page + 1 : undefined,
    enabled: Boolean(serviceId),
  });
}
