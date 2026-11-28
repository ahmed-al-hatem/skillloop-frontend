/** Query keys. Every admin key starts with `'admin'` so logout can drop them all at once. */
export const categoryKeys = {
  all: ['admin', 'categories'] as const,
  list: () => [...categoryKeys.all, 'list'] as const,
  /** Mutation key of `useUpdateCategory`, to find which rows are saving (`useMutationState`). */
  update: () => [...categoryKeys.all, 'update'] as const,
};

/** Categories change rarely (plan §7.2): keep them fresh for 5 minutes. */
export const CATEGORIES_STALE_TIME = 5 * 60_000;
