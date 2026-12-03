import type { RouteObject } from 'react-router';
import { ROUTES } from '@/shared/constants/routes';
import type { AuthRouteHandle } from './components/AuthBrandPanel';
import { RedirectIfAuthed } from './components/RedirectIfAuthed';
import { RequireAuth } from './components/RequireAuth';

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
        lazy: () => import('./pages/LoginPage').then((m) => ({ Component: m.LoginPage })),
        handle: { authHero: 'guitar' } satisfies AuthRouteHandle,
      },
      {
        path: ROUTES.register,
        lazy: () => import('./pages/RegisterPage').then((m) => ({ Component: m.RegisterPage })),
        handle: {
          unverifiedRedirect: ROUTES.checkEmail,
        } satisfies AuthRouteHandle,
      },
    ],
  },
  // A signed-in member can reset too: the reset logs out every device, this one included.
  {
    path: ROUTES.forgotPassword,
    lazy: () =>
      import('./pages/ForgotPasswordPage').then((m) => ({ Component: m.ForgotPasswordPage })),
  },
  {
    path: ROUTES.resetPassword,
    lazy: () =>
      import('./pages/ResetPasswordPage').then((m) => ({ Component: m.ResetPasswordPage })),
  },
  // The email link opens signed out, signed in, or signed in to another account.
  {
    path: ROUTES.verifyEmail,
    lazy: () => import('./pages/VerifyEmailPage').then((m) => ({ Component: m.VerifyEmailPage })),
  },
  // Member-only: the email and the resend limit belong to the logged-in account.
  {
    element: <RequireAuth />,
    children: [
      {
        path: ROUTES.checkEmail,
        lazy: () => import('./pages/CheckEmailPage').then((m) => ({ Component: m.CheckEmailPage })),
      },
    ],
  },
];
