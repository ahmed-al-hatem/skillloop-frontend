import { useRef, useState } from 'react';
import { useCurrentUser } from '@/features/auth';
import { useWallet } from '@/features/wallet';
import type { UserSummary } from '@/shared/schemas/user-summary.schema';
import { useCreateBooking } from '../api/bookings.queries';
import { getBookingEligibility, type MissingActivation } from '../lib/bookingEligibility';
import { describeCreateBookingError, type BookingErrorBanner } from '../lib/createBookingError';
import { clearNoteDraft } from '../lib/noteDraft';
import type { BookingDetails } from '../schemas/booking.schema';

/** What the booking step needs to know about the service (the caller maps its own type). */
export type BookingFlowService = {
  id: string;
  title: string;
  pricePoints: number;
  provider: UserSummary;
  /** Short facts shown as chips, e.g. «جلسة · ساعة واحدة», «عن بُعد». */
  facts: string[];
};

export type BookingFlowView =
  | { kind: 'loading' }
  | { kind: 'loadError'; error: unknown; retry: () => void; isRetrying: boolean }
  | { kind: 'own' }
  | { kind: 'inactive'; missing: MissingActivation }
  | { kind: 'insufficient'; pointsAvailable: number; pointsHeld: number; pointsNeeded: number }
  | { kind: 'ready'; pointsAvailable: number }
  | { kind: 'success'; booking: BookingDetails };

type ServerBlock =
  | { kind: 'inactive'; missing: MissingActivation }
  | { kind: 'insufficient'; pointsNeeded: number | null };

/**
 * The booking step's state machine. Reads `me` and `GET /wallet`, decides which screen to show
 * (UX pre-checks), sends `POST /bookings` once at a time, and turns failures into a screen or a
 * banner. A server answer always wins over the pre-checks: they may run on stale data.
 */
export function useBookingFlow(service: BookingFlowService) {
  const me = useCurrentUser();
  const wallet = useWallet();
  const create = useCreateBooking();
  const [serverBlock, setServerBlock] = useState<ServerBlock | null>(null);
  const [banner, setBanner] = useState<BookingErrorBanner | null>(null);

  // Set synchronously: a fast double click reaches here twice before `isPending` re-renders
  // (form validation is async), and a second POST could create a second booking.
  const inFlight = useRef(false);

  function submit(note: string, onFieldErrors: (fieldErrors: Record<string, string>) => void) {
    if (inFlight.current || create.isPending || create.isSuccess) return;
    inFlight.current = true;
    setBanner(null);
    create.mutate(
      { serviceId: service.id, note },
      {
        onSettled: () => {
          inFlight.current = false;
        },
        onSuccess: () => clearNoteDraft(service.id),
        onError: (error) => {
          const outcome = describeCreateBookingError(error);
          if (outcome.kind === 'banner') setBanner(outcome.banner);
          else if (outcome.kind === 'fields') onFieldErrors(outcome.fieldErrors);
          else setServerBlock(outcome);
        },
      },
    );
  }

  function getView(): BookingFlowView {
    if (create.isSuccess) return { kind: 'success', booking: create.data };
    if (me.isPending || wallet.isPending) return { kind: 'loading' };
    if (me.isError || wallet.isError) {
      return {
        kind: 'loadError',
        error: me.error ?? wallet.error,
        retry: () => {
          void me.refetch();
          void wallet.refetch();
        },
        isRetrying: me.isRefetching || wallet.isRefetching,
      };
    }

    const { pointsAvailable, pointsHeld } = wallet.data;
    if (serverBlock?.kind === 'inactive') return serverBlock;
    if (serverBlock?.kind === 'insufficient') {
      const computed = Math.max(service.pricePoints - pointsAvailable, 0);
      return {
        kind: 'insufficient',
        pointsAvailable,
        pointsHeld,
        pointsNeeded: serverBlock.pointsNeeded ?? computed,
      };
    }

    const eligibility = getBookingEligibility({
      me: me.data,
      pointsAvailable,
      pricePoints: service.pricePoints,
      providerId: service.provider.id,
    });
    if (eligibility.kind === 'ready') return { kind: 'ready', pointsAvailable };
    if (eligibility.kind === 'insufficient') return { ...eligibility, pointsHeld };
    return eligibility;
  }

  return {
    view: getView(),
    submit,
    isSubmitting: create.isPending,
    banner,
    dismissBanner: () => setBanner(null),
  };
}
