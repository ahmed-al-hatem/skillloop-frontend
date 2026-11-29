import { Navigate, Outlet, useSearchParams } from 'react-router';
import { ROUTES } from '@/shared/constants/routes';
import { safeNext } from '@/shared/lib/next';
import { tokenStorage } from '@/shared/lib/token-storage';
import { useCurrentUser } from '../api/auth.queries';
import { AuthGuardFallback } from './AuthGuardFallback';

/**
 * Wraps guest-only pages (login, register). A signed-in user goes to `?next=`, else admins to
 * the dashboard and members home. If `me` fails (expired session), the guest page is shown.
 */
export function RedirectIfAuthed() {
  const [params] = useSearchParams();
  const me = useCurrentUser();

  if (!tokenStorage.get() || me.isError) return <Outlet />;
  if (me.isPending) return <AuthGuardFallback />;

  const fallback = me.data.role === 'ADMIN' ? ROUTES.admin.root : ROUTES.home;
  return <Navigate replace to={safeNext(params.get('next'), fallback)} />;
}
