import { keepPreviousData, useInfiniteQuery, useQuery } from '@tanstack/react-query';
import type { PriceQuoteParams } from '../schemas/service-request.schema';
import type { SearchServicesParams } from '../schemas/service.schema';
import {
  getMyServices,
  getPriceQuote,
  getService,
  searchServices,
  type MyServicesParams,
} from './services.api';

export const servicesKeys = {
  all: ['services'] as const,
  searches: () => [...servicesKeys.all, 'search'] as const,
  search: (params: SearchServicesParams) => [...servicesKeys.searches(), params] as const,
  browse: (params: Omit<SearchServicesParams, 'page'>) =>
    [...servicesKeys.searches(), 'browse', params] as const,
  details: () => [...servicesKeys.all, 'detail'] as const,
  detail: (id: string) => [...servicesKeys.details(), id] as const,
  mine: () => [...servicesKeys.all, 'mine'] as const,
  mineList: (params: MyServicesParams) => [...servicesKeys.mine(), params] as const,
  quote: (params: PriceQuoteParams) => [...servicesKeys.all, 'quote', params] as const,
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

/** My services, all statuses (`GET /me/services`). */
export function useMyServices(params: MyServicesParams = {}) {
  return useQuery({
    queryKey: servicesKeys.mineList(params),
    queryFn: () => getMyServices(params),
  });
}

/**
 * Suggested price and allowed range (`GET /pricing/quote`). Pass `undefined` until the form has
 * the category, the type and that type's pricing fields. The last quote stays while a new one loads.
 */
export function usePriceQuote(params: PriceQuoteParams | undefined) {
  return useQuery({
    queryKey: servicesKeys.quote(params ?? ({} as PriceQuoteParams)),
    queryFn: () => getPriceQuote(params as PriceQuoteParams),
    enabled: Boolean(params),
    placeholderData: keepPreviousData,
    staleTime: 5 * 60 * 1000,
  });
}
