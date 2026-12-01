import type { RouteObject } from 'react-router';
import { RequireAuth } from '@/features/auth';
import { ROUTES } from '@/shared/constants/routes';
import { ProfileMePage } from './pages/ProfileMePage';

/** Rendered inside `MainLayout`. `/me` is for logged-in members only. */
export const profileRoutes: RouteObject[] = [
  {
    element: <RequireAuth />,
    children: [{ path: ROUTES.profile, element: <ProfileMePage /> }],
  },
];
