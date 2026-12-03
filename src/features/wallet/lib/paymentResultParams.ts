import { ROUTES } from '@/shared/constants/routes';

/** URL params that open the payment-result modal: `?payment=<id>`, plus `&cancelled=1` from the gateway's cancel link. */
export const PAYMENT_PARAM = 'payment';
export const CANCELLED_PARAM = 'cancelled';

/** The wallet tab with the result modal of one payment open. Shareable; Back leaves the modal. */
export function paymentResultHref(id: string, { cancelled = false } = {}) {
  const params = new URLSearchParams({ tab: 'wallet', [PAYMENT_PARAM]: id });
  if (cancelled) params.set(CANCELLED_PARAM, '1');
  return `${ROUTES.profile}?${params.toString()}`;
}
