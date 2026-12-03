import { Navigate, useParams, useSearchParams } from 'react-router';
import { ROUTES } from '@/shared/constants/routes';
import { CANCELLED_PARAM, paymentResultHref } from '../lib/paymentResultParams';

/**
 * `/me/payments/:id` — the return link the gateway and checkout pages already use. The result is a
 * modal now, so this lands on the wallet tab with it open (`/me?tab=wallet&payment=<id>`).
 */
export function PaymentResultRedirect() {
  const { id } = useParams();
  const [params] = useSearchParams();
  if (!id) return <Navigate replace to={ROUTES.profileTab('wallet')} />;
  return (
    <Navigate
      replace
      to={paymentResultHref(id, { cancelled: params.get(CANCELLED_PARAM) === '1' })}
    />
  );
}
