import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { Category, CategoryCreate, CategoryUpdate } from '../schemas/category.schema';
import { createCategory, getCategories, updateCategory } from './categories.api';
import { CATEGORIES_STALE_TIME, categoryKeys } from './categories.keys';

/** All categories with pricing, in `sortOrder`. Also used by suggestions (merge target) and services. */
export function useAdminCategories() {
  return useQuery({
    queryKey: categoryKeys.list(),
    queryFn: getCategories,
    staleTime: CATEGORIES_STALE_TIME,
  });
}

/** Creates a category (drawer, plan 6.2). Errors: 400 `VALIDATION_ERROR`, 409 `ALREADY_EXISTS`. */
export function useCreateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: CategoryCreate) => createCategory(body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: categoryKeys.list() }),
  });
}

export type UpdateCategoryVariables = { id: string; body: CategoryUpdate };

/**
 * Edits, activates or deactivates a category. The list is updated **optimistically** (the active
 * switch flips at once) and rolled back if the request fails.
 * Errors: 400 `VALIDATION_ERROR` (e.g. deactivating «أخرى»), 404, 409 `ALREADY_EXISTS`.
 */
export function useUpdateCategory() {
  const queryClient = useQueryClient();
  const key = categoryKeys.list();
  return useMutation({
    mutationKey: categoryKeys.update(),
    mutationFn: ({ id, body }: UpdateCategoryVariables) => updateCategory(id, body),
    onMutate: async ({ id, body }) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<Category[]>(key);
      queryClient.setQueryData<Category[]>(key, (list) =>
        list?.map((c) => (c.id === id ? { ...c, ...body } : c)),
      );
      return { previous };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) queryClient.setQueryData(key, context.previous);
    },
    onSuccess: (category) =>
      queryClient.setQueryData<Category[]>(key, (list) =>
        list?.map((c) => (c.id === category.id ? category : c)),
      ),
    onSettled: () => queryClient.invalidateQueries({ queryKey: key }),
  });
}
