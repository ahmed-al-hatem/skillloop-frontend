import type { AnimationItem } from 'lottie-web';
import { useEffect, useRef, useState } from 'react';
import { useTheme } from '@/shared/hooks/useTheme';

export type SplashScreenProps = {
  /** The app finished booting (mock worker etc.) and is mounted under the splash. Required. */
  ready: boolean;
  /** The first screen has its code and data. Waited for at most `SETTLE_CAP_MS` after the logo. */
  settled: boolean;
  /** Called after the fade-out, when the splash can be removed. */
  onDone: () => void;
};

const FADE_MS = 400;
/** How long the still logo stays when the visitor prefers reduced motion. */
const REDUCED_MOTION_MS = 600;
/** The exported animation is empty until this frame (≈1.1s at 30fps), so playback starts here. */
const FIRST_FRAME = 32;
/** Longest wait for the first screen's data once the logo has played; then pages show their loading states. */
const SETTLE_CAP_MS = 3000;
/** Safety net: if the animation hasn't loaded by then (slow network, failed chunk), stop waiting for it. */
const MAX_MS = 4000;

function loadAnimationData(theme: 'dark' | 'light') {
  return theme === 'dark'
    ? import('@/shared/assets/brand/splash/logo-motion-dark.json')
    : import('@/shared/assets/brand/splash/logo-motion-light.json');
}

/**
 * Full-screen brand splash shown once when the site opens: plays the SkillLoop motion logo
 * (Lottie, light or dark by the saved theme), then fades out once the app is ready and its first
 * screen has loaded (or after `SETTLE_CAP_MS`).
 * The Lottie player and animation are loaded in their own chunks so they don't grow the main bundle.
 */
export function SplashScreen({ ready, settled, onDone }: SplashScreenProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { theme } = useTheme();
  const [played, setPlayed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    let cancelled = false;
    let animation: AnimationItem | undefined;
    let reducedTimer: number | undefined;
    const maxTimer = window.setTimeout(() => setPlayed(true), MAX_MS);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    Promise.all([import('lottie-web/build/player/lottie_light'), loadAnimationData(theme)])
      .then(([{ default: lottie }, { default: animationData }]) => {
        if (cancelled) return;
        // lottie-web mutates the data it gets, so each mount gets its own copy.
        const item = lottie.loadAnimation({
          container,
          renderer: 'svg',
          loop: false,
          autoplay: false,
          animationData: structuredClone(animationData),
        });
        animation = item;
        item.addEventListener('DOMLoaded', () => {
          window.clearTimeout(maxTimer);
          if (reducedMotion) {
            item.goToAndStop(item.totalFrames - 1, true);
            reducedTimer = window.setTimeout(() => setPlayed(true), REDUCED_MOTION_MS);
          } else {
            item.addEventListener('complete', () => setPlayed(true));
            item.playSegments([FIRST_FRAME, item.totalFrames], true);
          }
        });
      })
      .catch(() => setPlayed(true));

    return () => {
      cancelled = true;
      window.clearTimeout(maxTimer);
      window.clearTimeout(reducedTimer);
      animation?.destroy();
    };
  }, [theme]);

  const [capReached, setCapReached] = useState(false);

  useEffect(() => {
    if (!played || !ready) return;
    const timer = window.setTimeout(() => setCapReached(true), SETTLE_CAP_MS);
    return () => window.clearTimeout(timer);
  }, [played, ready]);

  const leaving = played && ready && (settled || capReached);

  useEffect(() => {
    if (!leaving) return;
    const timer = window.setTimeout(onDone, FADE_MS);
    return () => window.clearTimeout(timer);
  }, [leaving, onDone]);

  return (
    <div
      role="status"
      aria-live="polite"
      // No cn() here on purpose: tailwind-merge would join the entry chunk the splash waits for.
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-background transition-opacity duration-400 ${leaving ? 'pointer-events-none opacity-0' : ''}`}
    >
      <div ref={containerRef} aria-hidden="true" className="size-[min(90vw,560px)]" />
      <span className="sr-only">SkillLoop — جارٍ التحميل…</span>
    </div>
  );
}
