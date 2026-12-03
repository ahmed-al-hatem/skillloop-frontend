import type { RouteObject } from 'react-router';
import { RequireAuth } from '@/features/auth';
import { ROUTES } from '@/shared/constants/routes';

/** Rendered inside `MainLayout`. `/me` is for logged-in members only; `/users/:id` is public. */
export const profileRoutes: RouteObject[] = [
  {
    element: <RequireAuth />,
    children: [
      {
        path: ROUTES.profile,
        lazy: () => import('./pages/ProfileMePage').then((m) => ({ Component: m.ProfileMePage })),
      },
    ],
  },
  {
    path: ROUTES.user(':id'),
    lazy: () =>
      import('./pages/PublicProfilePage').then((m) => ({ Component: m.PublicProfilePage })),
  },
];
