import { useCallback, useEffect, useRef, useState } from 'react';

export type ScrollSide = 'start' | 'end';

/**
 * For a horizontal scroller: whether more content hides at its start / end side
 * (RTL-aware), and `scrollToward(side)` to move it about one view-width, smoothly.
 * In RTL browsers report `scrollLeft` from 0 down to negative values, so we use its absolute value.
 */
export function useScrollOverflow<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [overflow, setOverflow] = useState({ start: false, end: false });

  const measure = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const offset = Math.abs(el.scrollLeft);
    const next = { start: offset > 1, end: offset < max - 1 };
    setOverflow((prev) => (prev.start === next.start && prev.end === next.end ? prev : next));
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    measure();
    el.addEventListener('scroll', measure, { passive: true });
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    // The content wrapper grows when items load, which changes the scroll width.
    if (el.firstElementChild) observer.observe(el.firstElementChild);
    return () => {
      el.removeEventListener('scroll', measure);
      observer.disconnect();
    };
  }, [measure]);

  const scrollToward = useCallback((side: ScrollSide) => {
    const el = ref.current;
    if (!el) return;
    const rtl = getComputedStyle(el).direction === 'rtl';
    const towardEnd = side === 'end' ? 1 : -1;
    const distance = Math.max(el.clientWidth * 0.75, 120);
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({
      left: distance * towardEnd * (rtl ? -1 : 1),
      behavior: reduceMotion ? 'auto' : 'smooth',
    });
  }, []);

  return { ref, overflow, scrollToward };
}
