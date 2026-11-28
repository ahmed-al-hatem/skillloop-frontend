import type { RouteObject } from 'react-router';
import { ROUTES } from '@/shared/constants/routes';

/** Admin category suggestions page. Spread into the admin layout's children in `core/routes.tsx`. */
export const categorySuggestionsRoutes: RouteObject[] = [
  {
    path: ROUTES.admin.categorySuggestions,
    handle: { crumb: 'اقتراحات التصنيفات' },
    lazy: () =>
      import('./pages/CategorySuggestionsPage').then((m) => ({
        Component: m.CategorySuggestionsPage,
      })),
  },
];
