import { useQuery } from '@tanstack/react-query';
import type { SearchServicesParams } from '../schemas/service.schema';
import { searchServices } from './services.api';

export const servicesKeys = {
  all: ['services'] as const,
  searches: () => [...servicesKeys.all, 'search'] as const,
  search: (params: SearchServicesParams) => [...servicesKeys.searches(), params] as const,
};

/** Active services matching `params` (`GET /services`). */
export function useSearchServices(params: SearchServicesParams = {}) {
  return useQuery({
    queryKey: servicesKeys.search(params),
    queryFn: () => searchServices(params),
  });
}
