import type { UseFormSetError } from 'react-hook-form';
import type { ApiRequestError } from '@/shared/api/client';
import type { DisputeDecision } from '../schemas/dispute.schema';
import type { ResolveFormInput } from '../schemas/resolve-form.schema';

/** Puts the backend's `details[]` on the form fields. Returns false when none matched. */
export function applyServerErrors(
  error: ApiRequestError,
  setError: UseFormSetError<ResolveFormInput>,
  decision: DisputeDecision,
): boolean {
  let applied = false;
  for (const [field, message] of Object.entries(error.fieldErrors)) {
    const target =
      field === 'adminNote' || field === 'decision'
        ? field
        : field === 'receiverPercent'
          ? decision === 'SPLIT'
            ? 'splitPercent'
            : 'decision'
          : null;
    if (target) {
      setError(target, { message }, { shouldFocus: !applied });
      applied = true;
    }
  }
  return applied;
}
