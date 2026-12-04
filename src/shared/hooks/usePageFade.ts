import { useLayoutEffect, useRef } from 'react';
import { useLocation } from 'react-router';

/**
 * Fades the page area in (300ms, with a 6px rise) each time the path changes, so moving between
 * pages feels soft instead of a hard swap. React Router 8 has no app-wide view transition switch
 * (only `viewTransition` per link), so this animates the wrapper with the Web Animations API:
 * nothing remounts and page state is kept.
 *
 * Skipped on the first load, when only the query string or hash changes (filters, tabs, dialogs),
 * under reduced motion, and where `element.animate` is missing (old browsers, jsdom).
 */
export function usePageFade<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const { pathname } = useLocation();
  const previous = useRef(pathname);

  useLayoutEffect(() => {
    // Same path: first load, or StrictMode running the effect twice.
    if (previous.current === pathname) return;
    previous.current = pathname;

    const el = ref.current;
    if (!el || typeof el.animate !== 'function') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const animation = el.animate(
      [
        { opacity: 0, translate: '0 6px' },
        { opacity: 1, translate: '0 0' },
      ],
      { duration: 300, easing: 'ease-out' },
    );
    return () => animation.cancel();
  }, [pathname]);

  return ref;
}
