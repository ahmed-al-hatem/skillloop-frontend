import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { meQueryKey, useCurrentUser } from '@/features/auth';
import { useCelebrateArrival, walletKeys } from '@/features/wallet';
import { useToast } from '@/shared/hooks/useToast';
import { formatPoints } from '@/shared/lib/format';
import { bookingsKeys, useDeliveredBooking } from '../api/bookings.queries';
import {
  payoutWatchEnd,
  stopAllPayoutWatches,
  stopPayoutWatch,
  usePayoutWatches,
} from '../lib/payoutWatch';

/**
 * Mounted once in the main layout. For each booking I just delivered as the provider (see
 * `watchPayout`), notices when the requester confirms it: a toast, and coins fly from the booking
 * (its price in the open drawer, else the middle of the screen) to the header balance.
 * Signing out ends every watch: a poll sent without a token would get 401, and the 401 handler
 * clears the tokens, so a late one could sign out the next member right after they log in.
 */
export function BookingPayoutHost() {
  const userId = useCurrentUser().data?.id;
  const ids = usePayoutWatches();

  useEffect(() => {
    if (!userId) stopAllPayoutWatches();
  }, [userId]);

  if (!userId) return null;
  return ids.map((id) => <PayoutWatcher key={id} bookingId={id} />);
}

function PayoutWatcher({ bookingId }: { bookingId: string }) {
  const [until] = useState(() => payoutWatchEnd(bookingId));
  const booking = useDeliveredBooking(bookingId, until);
  const queryClient = useQueryClient();
  const toast = useToast();
  const celebrateArrival = useCelebrateArrival();
  const data = booking.data;

  useEffect(() => {
    if (!data) return;
    if (data.status === 'DELIVERED') return;
    stopPayoutWatch(bookingId);
    if (data.status !== 'COMPLETED') return;
    // Coins first: it holds the header on the old balance before the wallet is asked again.
    void celebrateArrival(
      document.querySelector(`[data-booking-points="${bookingId}"]`),
      data.pricePoints,
    );
    toast.success(`أُضيفت ${formatPoints(data.pricePoints)} نقطة إلى رصيدك`, {
      description: `أكّد العميل إتمام «${data.serviceTitle}».`,
    });
    void queryClient.invalidateQueries({ queryKey: walletKeys.all });
    void queryClient.invalidateQueries({ queryKey: bookingsKeys.all });
    void queryClient.invalidateQueries({ queryKey: meQueryKey });
  }, [data, bookingId, celebrateArrival, toast, queryClient]);

  // The watch ends after a while even if nothing happened.
  useEffect(() => {
    const timer = window.setTimeout(
      () => stopPayoutWatch(bookingId),
      Math.max(0, until - Date.now()),
    );
    return () => window.clearTimeout(timer);
  }, [bookingId, until]);

  return null;
}
