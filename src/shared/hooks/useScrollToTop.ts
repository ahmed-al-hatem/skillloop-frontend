import { useLayoutEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router';

/**
 * Opens every new page at its top. React Router swaps the page without a reload, so the browser
 * keeps the old scroll position and a link clicked low on one page used to land mid-way down the next.
 *
 * Skipped when:
 * - the URL has a hash (`/me#my-services`, `/#faq`): those links scroll to their section themselves;
 * - the navigation is back/forward (`POP`), so the browser can bring back where you were;
 * - only the query string changed (filters on «المهارات», profile tabs): same page, stay in place.
 */
export function useScrollToTop() {
  const { pathname, hash } = useLocation();
  const navigationType = useNavigationType();

  useLayoutEffect(() => {
    if (hash || navigationType === 'POP') return;
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    // Only a new path counts; `hash` and `navigationType` are read for the current navigation.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);
}
