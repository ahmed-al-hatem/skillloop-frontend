import { useCallback, useEffect, useState, type ComponentType } from 'react';
import type { AppProps } from './App';
import {
  canReloadForStaleChunk,
  isStaleChunkError,
  reloadForStaleChunk,
} from '@/shared/lib/stale-chunk';
import { SplashScreen } from './SplashScreen';

export type AppRootProps = {
  /** Startup work that must finish before the app mounts (data source selection, mock worker). */
  boot: Promise<void>;
};

/** Once per browser session: a reload or a new page in the same tab session skips the splash. */
const SPLASH_SEEN_KEY = 'sl-splash-seen';

function splashSeen() {
  try {
    return sessionStorage.getItem(SPLASH_SEEN_KEY) === '1';
  } catch {
    return false;
  }
}

function markSplashSeen() {
  try {
    sessionStorage.setItem(SPLASH_SEEN_KEY, '1');
  } catch {
    // Storage disabled: the splash just shows again next time.
  }
}

/**
 * Shows the splash right away, loads the app code and boots in parallel, mounts the app under the
 * splash, and lets the splash fade out once the first screen has its code and data (the session,
 * the balance and the page's own requests), so the visitor doesn't see skeletons or the header
 * changing right after it.
 *
 * The app is imported dynamically so the splash only waits for this small entry chunk, not for
 * the whole app bundle.
 */
export function AppRoot({ boot }: AppRootProps) {
  const [App, setApp] = useState<ComponentType<AppProps> | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [settled, setSettled] = useState(false);
  const [showSplash, setShowSplash] = useState(() => !splashSeen());

  const markSettled = useCallback(() => setSettled(true), []);
  const hideSplash = useCallback(() => {
    markSplashSeen();
    setShowSplash(false);
  }, []);

  useEffect(() => {
    let active = true;
    // A failed boot still mounts the app rather than leaving the splash up for good.
    Promise.all([boot.catch(() => undefined), import('./App'), import('@/features/auth')])
      .then(async ([, module, { restoreAuthSession }]) => {
        if (!active) return;
        await restoreAuthSession();
        if (active) setApp(() => module.App);
      })
      .catch((error: unknown) => {
        // A new release replaced the app file this tab asked for: reload once to pick it up.
        if (isStaleChunkError(error) && canReloadForStaleChunk()) reloadForStaleChunk();
        else if (active) {
          console.error('App failed to load', error);
          setLoadFailed(true);
        }
      });
    return () => {
      active = false;
    };
  }, [boot]);

  if (loadFailed) {
    // Kept plain: the shared UI lives in the app chunk that just failed to load.
    return (
      <p role="alert" className="grid min-h-dvh place-items-center p-6 text-center">
        تعذّر تحميل الموقع. حدّث الصفحة للمتابعة.
      </p>
    );
  }

  return (
    <>
      {App && (
        <div inert={showSplash}>
          <App onFirstScreenSettled={showSplash && !settled ? markSettled : undefined} />
        </div>
      )}
      {showSplash && <SplashScreen ready={App !== null} settled={settled} onDone={hideSplash} />}
    </>
  );
}
