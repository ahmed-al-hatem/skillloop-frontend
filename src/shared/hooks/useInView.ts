import { useEffect, useRef, useState } from 'react';

/**
 * `true` from the first time the element comes within `rootMargin` of the screen, then stays
 * `true` (no reset on scrolling away). Without `IntersectionObserver` (old browsers, jsdom) it is
 * `true` from the start, so nothing waits forever. Put the returned ref on the element.
 */
export function useInView<T extends HTMLElement>(rootMargin = '0px') {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(() => typeof IntersectionObserver === 'undefined');

  useEffect(() => {
    const el = ref.current;
    if (!el || inView) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setInView(true);
        observer.disconnect();
      },
      { rootMargin },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [inView, rootMargin]);

  return [ref, inView] as const;
}
