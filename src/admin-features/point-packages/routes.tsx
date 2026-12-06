import type { RouteObject } from 'react-router';
import { ROUTES } from '@/shared/constants/routes';

export const pointPackagesRoutes: RouteObject[] = [
  {
    path: ROUTES.admin.pointPackages,
    handle: { crumb: 'باقات النقاط' },
    lazy: () =>
      import('./pages/PointPackagesPage').then(({ PointPackagesPage }) => ({
        Component: PointPackagesPage,
      })),
  },
];
