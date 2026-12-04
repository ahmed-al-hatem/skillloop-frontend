import { lazy, Suspense, useEffect, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { endPointsFlight, usePointsCelebration } from '../lib/pointsCelebration';

// Own chunk: `motion` loads only when coins fly, never with the page.
const CoinFlight = lazy(() =>
  import('./CoinFlight').then((module) => ({ default: module.CoinFlight })),
);

const reducedMotionQuery = '(prefers-reduced-motion: reduce)';
const subscribeReducedMotion = (onChange: () => void) => {
  const media = window.matchMedia(reducedMotionQuery);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
};
const getReducedMotion = () => window.matchMedia(reducedMotionQuery).matches;

/**
 * Plays `celebratePoints` (coins flying to the header balance). Mounted once in `MainLayout`.
 * With `prefers-reduced-motion` the balance just updates.
 */
export function PointsCelebrationHost() {
  const { flight } = usePointsCelebration();
  const reduceMotion = useSyncExternalStore(subscribeReducedMotion, getReducedMotion);

  useEffect(() => {
    if (flight && reduceMotion) endPointsFlight();
  }, [flight, reduceMotion]);

  if (!flight || reduceMotion) return null;
  return createPortal(
    <Suspense fallback={null}>
      <CoinFlight key={flight.id} flight={flight} />
    </Suspense>,
    document.body,
  );
}
