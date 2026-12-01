import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { meQueryKey, useLogout } from '@/features/auth';
import { ROUTES } from '@/shared/constants/routes';

/**
 * Logs out, then goes to the home page.
 * `me` is set to null first: logging out clears the cache without re-rendering the header, which
 * would keep showing the member. Awaits the promise (not `mutate` callbacks) because the member
 * menu unmounts as soon as `me` is gone.
 */
export function useLogoutToHome() {
  const queryClient = useQueryClient();
  const logout = useLogout();
  const navigate = useNavigate();
  return async () => {
    const done = logout.mutateAsync().catch(() => undefined);
    queryClient.setQueryData(meQueryKey, null);
    await done;
    void navigate(ROUTES.home);
  };
}
