import type { RouteObject } from 'react-router';
import { RequireAuth } from '@/features/auth';
import { ROUTES } from '@/shared/constants/routes';
import { ProfileMePage } from './pages/ProfileMePage';
import { PublicProfilePage } from './pages/PublicProfilePage';

/** Rendered inside `MainLayout`. `/me` is for logged-in members only; `/users/:id` is public. */
export const profileRoutes: RouteObject[] = [
  {
    element: <RequireAuth />,
    children: [{ path: ROUTES.profile, element: <ProfileMePage /> }],
  },
  { path: ROUTES.user(':id'), element: <PublicProfilePage /> },
];
