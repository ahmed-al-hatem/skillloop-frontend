import { keepPreviousData, useInfiniteQuery, useQuery } from '@tanstack/react-query';
import type { SearchServicesParams } from '../schemas/service.schema';
import { getService, searchServices } from './services.api';

export const servicesKeys = {
  all: ['services'] as const,
  searches: () => [...servicesKeys.all, 'search'] as const,
  search: (params: SearchServicesParams) => [...servicesKeys.searches(), params] as const,
  browse: (params: Omit<SearchServicesParams, 'page'>) =>
    [...servicesKeys.searches(), 'browse', params] as const,
  details: () => [...servicesKeys.all, 'detail'] as const,
  detail: (id: string) => [...servicesKeys.details(), id] as const,
};

/** Active services matching `params` (`GET /services`). */
export function useSearchServices(params: SearchServicesParams = {}) {
  return useQuery({
    queryKey: servicesKeys.search(params),
    queryFn: () => searchServices(params),
  });
}

/**
 * The skills page list: `GET /services` page by page ("عرض المزيد").
 * While new filters load, the previous results stay on screen (no flash to a skeleton).
 */
export function useBrowseServices(
  params: Omit<SearchServicesParams, 'page'>,
  { enabled = true }: { enabled?: boolean } = {},
) {
  return useInfiniteQuery({
    queryKey: servicesKeys.browse(params),
    queryFn: ({ pageParam }) => searchServices({ ...params, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: ({ meta }) =>
      meta.page * meta.pageSize < meta.total ? meta.page + 1 : undefined,
    placeholderData: keepPreviousData,
    enabled,
  });
}

/** One service with its description and status (`GET /services/{id}`). */
export function useService(id: string | undefined) {
  return useQuery({
    queryKey: servicesKeys.detail(id ?? ''),
    queryFn: () => getService(id ?? ''),
    enabled: Boolean(id),
  });
}
