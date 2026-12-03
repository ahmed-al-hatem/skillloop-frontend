import { Navigate, useSearchParams } from 'react-router';
import { z } from 'zod';
import { ROUTES } from '@/shared/constants/routes';
import { CANCELLED_PARAM, paymentResultHref } from '../lib/paymentResultParams';

/** The payment gateway appends `paymentId` when it sends a member back to `/wallet`. */
export function WalletRedirect() {
  const [params] = useSearchParams();
  const payment = z.uuid().safeParse(params.get('paymentId'));
  if (!payment.success) return <Navigate to={ROUTES.profileTab('wallet')} replace />;

  return (
    <Navigate
      to={paymentResultHref(payment.data, { cancelled: params.get(CANCELLED_PARAM) === '1' })}
      replace
    />
  );
}
