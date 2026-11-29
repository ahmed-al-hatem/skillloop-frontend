import type { RouteObject } from 'react-router';
import { ROUTES } from '@/shared/constants/routes';
import { RedirectIfAuthed } from './components/RedirectIfAuthed';
import { LoginPage } from './pages/LoginPage';

/**
 * Rendered inside `AuthLayout`. Pages are added when the screens are built (plan §5).
 * Guest-only pages (login, register) go under `RedirectIfAuthed`; the others (forgot/reset
 * password, verify/check email, add phone) sit next to it.
 */
export const authRoutes: RouteObject[] = [
  {
    element: <RedirectIfAuthed />,
    children: [{ path: ROUTES.login, element: <LoginPage /> }],
  },
];
