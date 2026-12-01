import { toApiError, type ApiRequestError } from '@/shared/api/client';
import { useToast } from '@/shared/hooks/useToast';
import type { BookingActionRequest } from '../api/bookings.api';
import { useBookingAction } from '../api/bookings.queries';

/**
 * Runs a booking action and toasts the result. Resolves `true` on success. On a field error
 * (`VALIDATION_ERROR`) it calls `onFieldErrors` and leaves the dialog open; any other error
 * (e.g. `INVALID_STATE_TRANSITION`: the other side acted first) shows the server message.
 */
export function useRunBookingAction() {
  const mutation = useBookingAction();
  const toast = useToast();

  async function run(
    id: string,
    request: BookingActionRequest,
    done: [string, string],
    onFieldErrors?: (error: ApiRequestError) => void,
  ) {
    try {
      await mutation.mutateAsync({ id, request });
      toast.success(done[0], { description: done[1] });
      return true;
    } catch (e) {
      const error = toApiError(e);
      if (onFieldErrors && Object.keys(error.fieldErrors).length > 0) onFieldErrors(error);
      else toast.error(error.message);
      return false;
    }
  }

  return { run, isPending: mutation.isPending };
}
