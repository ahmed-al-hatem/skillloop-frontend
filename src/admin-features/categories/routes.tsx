import type { RouteObject } from 'react-router';
import { ROUTES } from '@/shared/constants/routes';

/** Admin categories pages. Spread into the admin layout's children in `core/routes.tsx`. */
export const categoriesRoutes: RouteObject[] = [
  {
    path: ROUTES.admin.categories,
    handle: { crumb: 'التصنيفات' },
    lazy: () => import('./pages/CategoriesPage').then((m) => ({ Component: m.CategoriesPage })),
  },
];
