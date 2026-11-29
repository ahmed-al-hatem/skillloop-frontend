import { useCallback, useState } from 'react';
import { ApiRequestError } from '@/shared/api/client';
import { tokenStorage } from '@/shared/lib/token-storage';
import { useCurrentUser } from '../api/auth.queries';
import type {
  LoginRequiredCopy,
  LoginRequiredDialogProps,
} from '../components/LoginRequiredDialog';

/**
 * Guards buttons that need a signed-in member (book, create a service). Signed in → the action
 * runs. Guest → the login-required dialog opens instead.
 *
 * ```tsx
 * const { requireAuth, loginDialog } = useRequireAuth();
 * <Button onClick={requireAuth(book)}>احجز</Button>
 * <LoginRequiredDialog {...loginDialog} />
 * ```
 *
 * UX only: the backend still checks the token (and the verified email / phone) on every call.
 */
export function useRequireAuth() {
  const me = useCurrentUser();
  const [copy, setCopy] = useState<LoginRequiredCopy | null>(null);

  const isSignedIn =
    Boolean(tokenStorage.get()) &&
    !(me.error instanceof ApiRequestError && me.error.status === 401);

  const requireAuth = useCallback(
    <Args extends unknown[]>(action: (...args: Args) => void, dialogCopy?: LoginRequiredCopy) =>
      (...args: Args) => {
        if (isSignedIn) action(...args);
        else setCopy(dialogCopy ?? {});
      },
    [isSignedIn],
  );

  const loginDialog: LoginRequiredDialogProps = {
    ...copy,
    open: copy !== null,
    onOpenChange: (open) => {
      if (!open) setCopy(null);
    },
  };

  return { requireAuth, loginDialog, isSignedIn };
}
