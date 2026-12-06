import { useInfiniteQuery, useQueries } from '@tanstack/react-query';
import type { PageParams } from '@/shared/api/types';
import { listServiceReviews, listUserReviews } from './reviews.api';

export const reviewsKeys = {
  all: ['reviews'] as const,
  service: (serviceId: string, params: PageParams) =>
    [...reviewsKeys.all, 'service', serviceId, params] as const,
  servicePages: (serviceId: string, pageSize: number) =>
    [...reviewsKeys.all, 'service', serviceId, 'pages', pageSize] as const,
  userPages: (userId: string, pageSize: number) =>
    [...reviewsKeys.all, 'user', userId, 'pages', pageSize] as const,
};

/** Reviews per «المزيد» page on the profile (reviews tab and public profile). */
export const USER_REVIEWS_PAGE_SIZE = 5;

/** Reviews of several services at once (one `GET /services/{id}/reviews` per id, in parallel). */
export function useServicesReviews(
  serviceIds: string[],
  params: PageParams = {},
  options: { staleTime?: number } = {},
) {
  return useQueries({
    queries: serviceIds.map((serviceId) => ({
      queryKey: reviewsKeys.service(serviceId, params),
      queryFn: () => listServiceReviews(serviceId, params),
      ...options,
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

/** Reviews a member received, newest first, `pageSize` at a time («المزيد»). */
export function useUserReviews(userId: string | undefined, pageSize = USER_REVIEWS_PAGE_SIZE) {
  return useInfiniteQuery({
    queryKey: reviewsKeys.userPages(userId ?? '', pageSize),
    queryFn: ({ pageParam }) => listUserReviews(userId ?? '', { page: pageParam, pageSize }),
    initialPageParam: 1,
    getNextPageParam: ({ meta }) =>
      meta.page * meta.pageSize < meta.total ? meta.page + 1 : undefined,
    enabled: Boolean(userId),
  });
}
