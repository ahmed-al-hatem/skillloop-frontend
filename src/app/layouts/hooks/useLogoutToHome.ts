import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { meQueryKey, useLogout } from '@/features/auth';
import { ROUTES } from '@/shared/constants/routes';

/**
 * Logs out, then goes to the home page. Rejects if the logout fails, so a caller can tell the member.
 * `me` is set to null first: logging out clears the cache without re-rendering the header, which
 * would keep showing the member. Awaits the promise (not `mutate` callbacks) because the member
 * menu unmounts as soon as `me` is gone. On failure `me` is refetched, so the member stays logged in.
 */
export function useLogoutToHome() {
  const queryClient = useQueryClient();
  const logout = useLogout();
  const navigate = useNavigate();
  return async () => {
    const done = logout.mutateAsync();
    queryClient.setQueryData(meQueryKey, null);
    try {
      await done;
    } catch (error) {
      void queryClient.invalidateQueries({ queryKey: meQueryKey });
      throw error;
    }
    void navigate(ROUTES.home);
  };
}
