import { useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { useNavigate } from 'react-router';
import { ROUTES } from '@/shared/constants/routes';
import { meQueryKey } from '../api/auth.queries';
import { markWelcomePending } from '../lib/welcomePending';
import type { Me } from '../schemas/auth.schema';

/**
 * Takes the member who just verified their email to the home page. With `welcome`, the home page
 * opens the welcome gift (it shows nothing when the account got no welcome points).
 */
export function useEnterVerifiedHome() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useCallback(
    (user: Me, { welcome }: { welcome: boolean }) => {
      if (welcome) markWelcomePending(user.id);
      // Verifying changes the balance and history: drop what was cached before it.
      queryClient.removeQueries({ predicate: ({ queryKey }) => queryKey[0] !== meQueryKey[0] });
      queryClient.setQueryData(meQueryKey, user);
      void navigate(ROUTES.home, { replace: true });
    },
    [queryClient, navigate],
  );
}
