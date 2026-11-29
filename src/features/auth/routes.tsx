import type { RouteObject } from 'react-router';
import { ROUTES } from '@/shared/constants/routes';
import { RedirectIfAuthed } from './components/RedirectIfAuthed';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';

/**
 * Rendered inside `AuthLayout`. Pages are added when the screens are built (plan §5).
 * Guest-only pages (login, register) go under `RedirectIfAuthed`; the others (forgot/reset
 * password, verify/check email, add phone) sit next to it.
 */
export const authRoutes: RouteObject[] = [
  {
    element: <RedirectIfAuthed />,
    children: [],
  },
  // A signed-in member can reset too: the reset logs out every device, this one included.
  { path: ROUTES.forgotPassword, element: <ForgotPasswordPage /> },
  { path: ROUTES.resetPassword, element: <ResetPasswordPage /> },
];
