import type { RouteObject } from 'react-router';
import { RequireAuth } from '@/features/auth';
import { ROUTES } from '@/shared/constants/routes';

/** Rendered inside `MainLayout`. `/me` is for logged-in members only; `/users/:id` is public. */
export const profileRoutes: RouteObject[] = [
  {
    // The footer stays below the viewport during auth, on errors, and on short tabs.
    element: (
      <div className="min-h-svh bg-results-band">
        <RequireAuth />
      </div>
    ),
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
