import { useEffect, useState } from 'react';

type HideOnScrollOptions = {
  /** Never hidden above this scroll position (px), so the top of the page always shows the bar. */
  revealAbove?: number;
  /** Ignore scroll moves smaller than this (px): trackpad jitter must not toggle the bar. */
  tolerance?: number;
};

/**
 * `true` while the user scrolls down past `revealAbove`, `false` as soon as they scroll up.
 * For a sticky bar that slides away while reading and comes back on the first scroll up.
 */
export function useHideOnScroll({
  revealAbove = 96,
  tolerance = 6,
}: HideOnScrollOptions = {}): boolean {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    let frame = 0;

    const update = () => {
      frame = 0;
      const y = window.scrollY;
      if (y <= revealAbove) {
        setHidden(false);
      } else if (Math.abs(y - lastY) >= tolerance) {
        setHidden(y > lastY);
      } else {
        return; // Too small a move: keep comparing against the last real one.
      }
      lastY = y;
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [revealAbove, tolerance]);

  return hidden;
}
