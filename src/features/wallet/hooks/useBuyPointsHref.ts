import { useLocation } from 'react-router';
import { BUY_PARAM, NEED_PARAM, RETURN_TO_PARAM } from '../lib/buyPointsParams';

export type UseBuyPointsHrefOptions = {
  /** Points still missing («ينقصك X نقطة»): picks the smallest package that covers it. */
  need?: number;
  /** Path to come back to after paying. */
  returnTo?: string;
};

/**
 * The link that opens the buy-points modal over the CURRENT page: same path and query, plus the
 * buy params. Use it with `<Link to={href}>` so Back closes the modal and the URL can be shared.
 */
export function useBuyPointsHref({ need, returnTo }: UseBuyPointsHrefOptions = {}): string {
  const { pathname, search } = useLocation();
  const params = new URLSearchParams(search);
  params.set(BUY_PARAM, '1');
  if (need && Number.isInteger(need) && need > 0) params.set(NEED_PARAM, String(need));
  else params.delete(NEED_PARAM);
  if (returnTo) params.set(RETURN_TO_PARAM, returnTo);
  return `${pathname}?${params.toString()}`;
}
