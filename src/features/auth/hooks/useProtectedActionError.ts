import { useCallback } from 'react';
import { useNavigate } from 'react-router';
import { ApiRequestError } from '@/shared/api/client';
import { ROUTES } from '@/shared/constants/routes';
import { useToast } from '@/shared/hooks/useToast';
import { authStrings, getAuthErrorMessage } from '../auth.strings';

const t = authStrings.protectedAction;

/** Where each 403 of a protected action sends the member to fix it. */
const FIXES = {
  EMAIL_NOT_VERIFIED: { to: ROUTES.checkEmail, label: t.verifyEmail },
  PHONE_REQUIRED: { to: ROUTES.addPhone, label: t.addPhone },
} as const;

/**
 * Handles the 403s of protected actions (book, create a service): `EMAIL_NOT_VERIFIED` and
 * `PHONE_REQUIRED` show an error toast with a button to the page that fixes it.
 * Returns `true` when it handled the error, so the caller shows its own message otherwise.
 *
 * ```ts
 * const handleProtectedError = useProtectedActionError();
 * book.mutate(body, { onError: (error) => handleProtectedError(error) || showOwnError(error) });
 * ```
 */
export function useProtectedActionError() {
  const toast = useToast();
  const navigate = useNavigate();

  return useCallback(
    (error: unknown) => {
      if (!(error instanceof ApiRequestError) || error.status !== 403) return false;
      if (error.code !== 'EMAIL_NOT_VERIFIED' && error.code !== 'PHONE_REQUIRED') return false;

      const fix = FIXES[error.code];
      toast.error(getAuthErrorMessage(error.code, error.message), {
        action: { label: fix.label, onClick: () => void navigate(fix.to) },
      });
      return true;
    },
    [toast, navigate],
  );
}
