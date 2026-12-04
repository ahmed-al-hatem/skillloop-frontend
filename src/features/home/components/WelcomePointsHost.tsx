import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import {
  clearWelcomePending,
  readWelcomePending,
  useCurrentUser,
  WelcomePointsDialog,
} from '@/features/auth';
import {
  celebratePoints,
  Coin3D,
  holdShownPoints,
  useWallet,
  useWalletTransactions,
} from '@/features/wallet';

// Own chunk: `motion` loads only when the gift opens.
const SpinningCoin = lazy(() =>
  import('./SpinningCoin').then((module) => ({ default: module.SpinningCoin })),
);

/**
 * The welcome gift on the home page, once, for a member who just got the welcome points
 * (`markWelcomePending`). The amount is the member's `WELCOME_BONUS` transaction and the balance
 * is `GET /wallet`: nothing is computed here. Until the gift is closed, the header shows the
 * balance without it; claiming sends coins from the gift to the header (the gift stays open until
 * the last coin has left it) and counts it up.
 */
export function WelcomePointsHost() {
  const { data: me } = useCurrentUser();
  const [pendingId] = useState(readWelcomePending);
  const active = Boolean(me && pendingId === me.id);
  const wallet = useWallet({ enabled: active });
  const bonus = useWalletTransactions('WELCOME_BONUS', 1, { enabled: active });
  const [closed, setClosed] = useState(false);
  const [claiming, setClaiming] = useState(false);
  const closeTimer = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  const points = bonus.data?.pages[0]?.data[0]?.availableChange;
  const balance = wallet.data?.pointsAvailable;
  const ready = active && !closed && points !== undefined && points > 0 && balance !== undefined;

  // No welcome transaction after all: forget the flag instead of asking again on every visit.
  const noBonus = active && bonus.isSuccess && !(points && points > 0);
  useEffect(() => {
    if (noBonus) clearWelcomePending();
  }, [noBonus]);

  useEffect(() => {
    if (ready) holdShownPoints(balance - points);
  }, [ready, balance, points]);

  if (!ready) return null;

  // The gift stays open while the coins come out of it, then closes.
  const claim = (source: HTMLElement | null) => {
    if (claiming) return;
    clearWelcomePending();
    setClaiming(true);
    const rect = source?.getBoundingClientRect() ?? new DOMRect(innerWidth / 2, innerHeight / 2);
    const leaving = celebratePoints({ source: rect, from: balance - points, to: balance });
    closeTimer.current = window.setTimeout(() => setClosed(true), leaving);
  };

  return (
    <WelcomePointsDialog
      open
      onOpenChange={() => undefined}
      points={points}
      icon={
        <Suspense fallback={<Coin3D className="[--coin-depth:12px] [--coin-size:84px]" />}>
          <SpinningCoin />
        </Suspense>
      }
      onClaim={claim}
      claiming={claiming}
    />
  );
}
