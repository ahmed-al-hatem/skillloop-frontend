import { Navigate, useSearchParams } from 'react-router';
import { z } from 'zod';
import { ROUTES } from '@/shared/constants/routes';

/** The payment gateway appends `paymentId` when it sends a member back to `/wallet`. */
export function WalletRedirect() {
  const [params] = useSearchParams();
  const payment = z.uuid().safeParse(params.get('paymentId'));
  if (!payment.success) return <Navigate to={ROUTES.profileTab('wallet')} replace />;

  const cancelled = params.get('cancelled') === '1' ? '?cancelled=1' : '';
  return <Navigate to={`${ROUTES.paymentResult(payment.data)}${cancelled}`} replace />;
}
