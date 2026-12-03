import { useCallback, useEffect, useRef } from 'react';
import { useLocation, useSearchParams } from 'react-router';
import { useRequireAuth } from '@/features/auth';
import { ROUTES } from '@/shared/constants/routes';
import { AGAIN_PARAM, BUY_PARAM, NEED_PARAM, RETURN_TO_PARAM } from '../lib/buyPointsParams';
import { BuyPointsDialog } from './BuyPointsDialog';

/**
 * Mounted once in the main layout: opens the buy-points modal over whatever page the member is on
 * while the URL has `?buy=1` (see `useBuyPointsHref`). Closing removes the buy params (`replace`,
 * so Back doesn't reopen it). Members only: a guest's link is handled by the page's own guard.
 */
export function BuyPointsHost() {
  const { isSignedIn } = useRequireAuth();
  const [params, setParams] = useSearchParams();
  const { pathname } = useLocation();
  const open = isSignedIn && params.get(BUY_PARAM) === '1';
  const need = Number(params.get(NEED_PARAM));

  // The link that opened the modal is often gone by then (a closed menu), so remember what to
  // focus when the modal closes: the clicked control, else the menu button that was expanded.
  const opener = useRef<{ clicked: Element | null; menuButton: Element | null }>({
    clicked: null,
    menuButton: null,
  });
  useEffect(() => {
    const remember = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target.closest('a,button') : null;
      opener.current = {
        clicked: target,
        menuButton: document.querySelector('button[aria-expanded="true"]'),
      };
    };
    document.addEventListener('click', remember, true);
    return () => document.removeEventListener('click', remember, true);
  }, []);
  const wasOpen = useRef(false);
  useEffect(() => {
    if (open || !wasOpen.current) {
      wasOpen.current = open;
      return;
    }
    wasOpen.current = false;
    const { clicked, menuButton } = opener.current;
    const target = [clicked, menuButton].find((el) => el?.isConnected);
    if (document.activeElement === document.body && target instanceof HTMLElement) target.focus();
  }, [open]);

  const onOpenChange = useCallback(
    (next: boolean) => {
      if (next) return;
      setParams(
        (prev) => {
          const out = new URLSearchParams(prev);
          out.delete(BUY_PARAM);
          out.delete(NEED_PARAM);
          out.delete(AGAIN_PARAM);
          // Checkout pages use `returnTo` themselves: keep it there.
          if (!pathname.startsWith(ROUTES.checkout)) out.delete(RETURN_TO_PARAM);
          return out;
        },
        { replace: true },
      );
    },
    [pathname, setParams],
  );

  if (!open) return null;
  return (
    <BuyPointsDialog
      open
      onOpenChange={onOpenChange}
      pointsNeeded={Number.isInteger(need) && need > 0 ? need : undefined}
      packageId={params.get(AGAIN_PARAM) ?? undefined}
      returnTo={params.get(RETURN_TO_PARAM) ?? undefined}
    />
  );
}
