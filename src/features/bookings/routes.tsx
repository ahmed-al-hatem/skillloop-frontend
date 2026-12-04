import type { RouteObject } from 'react-router';
import { RequireAuth } from '@/features/auth';
import { ROUTES } from '@/shared/constants/routes';

/** Rendered inside `MainLayout`. A dispute is visible to the two members of its booking only. */
export const bookingsRoutes: RouteObject[] = [
  {
    element: <RequireAuth />,
    children: [
      {
        path: ROUTES.dispute(':id'),
        lazy: () => import('./pages/DisputePage').then((m) => ({ Component: m.DisputePage })),
      },
    ],
  },
];
