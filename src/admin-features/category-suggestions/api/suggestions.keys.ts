import type { SuggestionListParams } from '../schemas/suggestion.schema';

/** Query keys. Every admin key starts with `'admin'` so logout can drop them all at once. */
export const suggestionKeys = {
  all: ['admin', 'categorySuggestions'] as const,
  lists: () => [...suggestionKeys.all, 'list'] as const,
  list: (params: SuggestionListParams) => [...suggestionKeys.lists(), params] as const,
};

/** Dashboard counters (owned by the overview feature): the sidebar's `pendingSuggestions` badge. */
export const adminDashboardKey = ['admin', 'dashboard'] as const;
