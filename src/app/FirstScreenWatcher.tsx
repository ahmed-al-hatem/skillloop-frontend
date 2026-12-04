import { useIsFetching } from '@tanstack/react-query';
import { useEffect, useSyncExternalStore } from 'react';
import { router } from './router';

export type FirstScreenWatcherProps = {
  /** Called once the first screen has its code and data (may be called more than once). */
  onSettled: () => void;
};

/**
 * The idle state must hold this long: a page starts its queries right after it renders, and
 * dependent queries (e.g. reviews after services) start right after the first one succeeds.
 */
const STABLE_MS = 150;

function subscribe(onChange: () => void) {
  return router.subscribe(() => onChange());
}

function isRouterIdle() {
  return router.state.initialized && router.state.navigation.state === 'idle';
}

/**
 * Reports when the first screen is ready: the current route (and its lazy page) is loaded and no
 * query is fetching. Generic on purpose — every page's own requests count, with no list of
 * endpoints here. Failed requests settle too: the page shows its own error state.
 */
export function FirstScreenWatcher({ onSettled }: FirstScreenWatcherProps) {
  const fetching = useIsFetching();
  const routerIdle = useSyncExternalStore(subscribe, isRouterIdle);
  const idle = routerIdle && fetching === 0;

  useEffect(() => {
    if (!idle) return;
    const timer = window.setTimeout(onSettled, STABLE_MS);
    return () => window.clearTimeout(timer);
  }, [idle, onSettled]);

  return null;
}
