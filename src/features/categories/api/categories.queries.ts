import { useQuery } from '@tanstack/react-query';
import { getCategories } from './categories.api';

export const categoriesKeys = {
  all: ['categories'] as const,
  list: () => [...categoriesKeys.all, 'list'] as const,
};

/** Active categories. They rarely change, so one fetch serves the header, home and footer. */
export function useCategories() {
  return useQuery({
    queryKey: categoriesKeys.list(),
    queryFn: getCategories,
    staleTime: 10 * 60 * 1000,
  });
}
