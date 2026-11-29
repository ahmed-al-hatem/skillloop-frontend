import { Navigate, Outlet, useSearchParams } from 'react-router';
import { ROUTES } from '@/shared/constants/routes';
import { safeNext } from '@/shared/lib/next';
import { tokenStorage } from '@/shared/lib/token-storage';
import { useCurrentUser } from '../api/auth.queries';
import { useAuthRouteHandle } from '../hooks/useAuthRouteHandle';
import { AuthGuardFallback } from './AuthGuardFallback';

/**
 * Wraps guest-only pages (login, register). A signed-in user goes to `?next=`, else admins to
 * the dashboard and members home. If `me` fails (expired session), the guest page is shown.
 * A page can send unverified members elsewhere with `handle.unverifiedRedirect`: register uses it
 * so the session that sign-up just started lands on "check your email", not home.
 */
export function RedirectIfAuthed() {
  const [params] = useSearchParams();
  const me = useCurrentUser();
  const unverifiedRedirect = useAuthRouteHandle('unverifiedRedirect');

  if (!tokenStorage.get() || me.isError) return <Outlet />;
  if (me.isPending) return <AuthGuardFallback />;

  if (unverifiedRedirect && !me.data.emailVerified) {
    return <Navigate replace to={unverifiedRedirect} />;
  }

  const fallback = me.data.role === 'ADMIN' ? ROUTES.admin.root : ROUTES.home;
  return <Navigate replace to={safeNext(params.get('next'), fallback)} />;
}
