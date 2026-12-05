import type { RouteObject } from 'react-router';
import { RequireAuth } from '@/features/auth';
import { ROUTES } from '@/shared/constants/routes';

/** Rendered inside `MainLayout`. Every member sees only their own notifications. */
export const notificationsRoutes: RouteObject[] = [
  {
    element: <RequireAuth />,
    children: [
      {
        path: ROUTES.notifications,
        lazy: () =>
          import('./pages/NotificationsPage').then((m) => ({ Component: m.NotificationsPage })),
      },
    ],
  },
];
