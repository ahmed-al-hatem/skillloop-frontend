import { useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { getWallet } from '../api/wallet.api';
import { walletKeys } from '../api/wallet.queries';
import { celebratePoints, endPointsFlight, holdShownPoints } from '../lib/pointsCelebration';
import type { Wallet } from '../schemas/wallet.schema';

/** Where coins come from when their source is not on screen: the middle of the window. */
function middleOfScreen() {
  return new DOMRect(window.innerWidth / 2 - 20, window.innerHeight / 2 - 20, 40, 40);
}

/**
 * For points the server just added (a paid purchase, a booking payout): returns a function that
 * keeps the header on the balance it shows, asks `GET /wallet` again, then sends coins from
 * `source` (or the middle of the screen) to the header while it counts up to the new balance.
 * `points` is the backend's amount of the movement; the balance is never computed here.
 */
export function useCelebrateArrival() {
  const queryClient = useQueryClient();
  return useCallback(
    async (source: Element | null, points: number) => {
      const before = queryClient.getQueryData<Wallet>(walletKeys.balance());
      // Before the refetch lands, so the header never jumps to the new number first.
      if (before) holdShownPoints(before.pointsAvailable);
      try {
        const wallet = await queryClient.fetchQuery({
          queryKey: walletKeys.balance(),
          queryFn: getWallet,
          staleTime: 0,
        });
        const rect = source?.isConnected ? source.getBoundingClientRect() : middleOfScreen();
        celebratePoints({
          source: rect,
          from: wallet.pointsAvailable - points,
          to: wallet.pointsAvailable,
        });
      } catch {
        // No new balance: show whatever the header has, without coins.
        endPointsFlight();
      }
    },
    [queryClient],
  );
}
