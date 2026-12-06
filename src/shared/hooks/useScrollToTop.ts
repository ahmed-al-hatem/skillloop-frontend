import { useEffectEvent, useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router';

/**
 * Opens every new page at its top. React Router swaps the page without a reload, so the browser
 * keeps the old scroll position and a link clicked low on one page used to land mid-way down the next.
 * A link to the page you're already on (the logo or «الرئيسية» while at `/#faq`) scrolls back to its
 * top smoothly.
 *
 * Skipped when:
 * - the URL has a hash (`/me#my-services`, `/#faq`): those links scroll to their section themselves;
 * - the navigation is back/forward (`POP`), so the browser can bring back where you were;
 * - only the query string changed (filters on «المهارات», profile tabs): same page, stay in place.
 */
export function useScrollToTop() {
  const { pathname, search, hash, key } = useLocation();
  const navigationType = useNavigationType();
  // Empty on the layout's first render: arriving from another layout (login → home) is a new page.
  const previous = useRef<{ pathname: string; search: string } | null>(null);

  const onNavigate = useEffectEvent(() => {
    const samePath = previous.current?.pathname === pathname;
    const querySwap = samePath && previous.current?.search !== search;
    previous.current = { pathname, search };
    if (hash || navigationType === 'POP' || querySwap) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: samePath && !reduceMotion ? 'smooth' : 'instant',
    });
  });
  // `key` changes on every navigation, even a click on a link to the URL you're already on.
  useLayoutEffect(() => onNavigate(), [key]);
}
