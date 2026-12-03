import { useCallback } from 'react';
import { useSearchParams } from 'react-router';
import { useRequireAuth } from '@/features/auth';
import { AGAIN_PARAM, BUY_PARAM, RETURN_TO_PARAM } from '../lib/buyPointsParams';
import { CANCELLED_PARAM, PAYMENT_PARAM } from '../lib/paymentResultParams';
import { paymentDestination } from '../lib/buyErrors';
import { PaymentResultDialog } from './PaymentResultDialog';

/**
 * Mounted once in the main layout, next to `BuyPointsHost`: opens the payment-result modal while
 * the URL has `?payment=<id>` (the gateway and checkout return links land on the wallet tab with it,
 * see `paymentResultHref`). Closing removes the params with `replace`, so Back doesn't reopen it.
 * «حاول مرة أخرى» swaps it for the package picker on the same package.
 */
export function PaymentResultHost() {
  const { isSignedIn } = useRequireAuth();
  const [params, setParams] = useSearchParams();
  const id = params.get(PAYMENT_PARAM);

  const clear = useCallback(
    (change?: (out: URLSearchParams) => void) => {
      setParams(
        (prev) => {
          const out = new URLSearchParams(prev);
          out.delete(PAYMENT_PARAM);
          out.delete(CANCELLED_PARAM);
          change?.(out);
          return out;
        },
        { replace: true },
      );
    },
    [setParams],
  );

  if (!isSignedIn || !id) return null;
  return (
    <PaymentResultDialog
      paymentId={id}
      cancelled={params.get(CANCELLED_PARAM) === '1'}
      onClose={() => clear()}
      onRetry={(payment) =>
        clear((out) => {
          out.set(BUY_PARAM, '1');
          out.set(AGAIN_PARAM, payment.package.id);
          const back = paymentDestination(payment.returnTo);
          if (back) out.set(RETURN_TO_PARAM, back);
        })
      }
    />
  );
}
