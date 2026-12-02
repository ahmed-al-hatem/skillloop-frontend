import type { RouteObject } from 'react-router';
import { ROUTES } from '@/shared/constants/routes';
import type { AuthRouteHandle } from './components/AuthBrandPanel';
import { RedirectIfAuthed } from './components/RedirectIfAuthed';
import { RequireAuth } from './components/RequireAuth';
import { CheckEmailPage } from './pages/CheckEmailPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { VerifyEmailPage } from './pages/VerifyEmailPage';

/**
 * Rendered inside `AuthLayout`. Pages are added when the screens are built (plan §5).
 * Guest-only pages (login, register) go under `RedirectIfAuthed`; the others (forgot/reset
 * password, verify/check email, add phone) sit next to it.
 */
export const authRoutes: RouteObject[] = [
  {
    element: <RedirectIfAuthed />,
    children: [
      {
        path: ROUTES.login,
        element: <LoginPage />,
        handle: { authHero: 'guitar' } satisfies AuthRouteHandle,
      },
      {
        path: ROUTES.register,
        element: <RegisterPage />,
        handle: {
          unverifiedRedirect: ROUTES.checkEmail,
        } satisfies AuthRouteHandle,
      },
    ],
  },
  // A signed-in member can reset too: the reset logs out every device, this one included.
  { path: ROUTES.forgotPassword, element: <ForgotPasswordPage /> },
  { path: ROUTES.resetPassword, element: <ResetPasswordPage /> },
  // The email link opens signed out, signed in, or signed in to another account.
  { path: ROUTES.verifyEmail, element: <VerifyEmailPage /> },
  // Member-only: the email and the resend limit belong to the logged-in account.
  {
    element: <RequireAuth />,
    children: [{ path: ROUTES.checkEmail, element: <CheckEmailPage /> }],
  },
];
