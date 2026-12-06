import type { RouteObject } from 'react-router';
import { RequireAuth } from '@/features/auth';
import { ROUTES } from '@/shared/constants/routes';

/** Rendered inside `MainLayout`. `/me` is for logged-in members only; `/users/:id` is public. */
export const profileRoutes: RouteObject[] = [
  {
    // The footer stays below the viewport during auth, on errors, and on short tabs.
    // The grey band runs on under the footer (its 32px top margin + 35px rounded
    // corners), like the skills page, so no white strip shows above the footer.
    element: (
      <div className="-mb-[67px] min-h-svh bg-results-band bg-page-wash bg-size-[100%_560px] bg-no-repeat pb-[67px]">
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
