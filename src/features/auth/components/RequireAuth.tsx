import { Navigate, Outlet, useLocation } from 'react-router';
import { ApiRequestError } from '@/shared/api/client';
import { ErrorState } from '@/shared/components/ErrorState';
import { ROUTES } from '@/shared/constants/routes';
import { withNext } from '@/shared/lib/next';
import { tokenStorage } from '@/shared/lib/token-storage';
import { useCurrentUser } from '../api/auth.queries';
import { AuthGuardFallback } from './AuthGuardFallback';

/**
 * Wraps member pages: signed-out users go to login and come back via `?next=`. Any role may
 * pass (admin pages use `RequireAdmin`). UX only: the backend checks the token on every call.
 */
export function RequireAuth() {
  const location = useLocation();
  const me = useCurrentUser();
  const here = location.pathname + location.search + location.hash;

  const signedOut =
    !tokenStorage.get() || (me.error instanceof ApiRequestError && me.error.status === 401);
  if (signedOut) return <Navigate replace to={withNext(ROUTES.login, here)} />;

  if (me.isPending) return <AuthGuardFallback />;

  if (me.isError) {
    return (
      <div className="flex min-h-[50dvh] items-center justify-center p-6">
        <ErrorState
          error={me.error}
          onRetry={() => void me.refetch()}
          isRetrying={me.isRefetching}
        />
      </div>
    );
  }

  return <Outlet />;
}
