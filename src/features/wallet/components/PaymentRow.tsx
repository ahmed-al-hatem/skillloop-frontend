import { Link } from 'react-router';
import { Button } from '@/shared/components/ui/Button';
import { StatusBadge } from '@/shared/components/ui/StatusBadge';
import { ROUTES } from '@/shared/constants/routes';
import { formatDateTime, formatPoints } from '@/shared/lib/format';
import { canRetryPayment, formatPrice, PAYMENT_STATUS, paymentRef } from '../lib/payments';
import type { Payment } from '../schemas/payment.schema';
import { WalletIcon } from './WalletIcon';

const RETRY_ICON =
  'M3 12a9 9 0 0 1 15.5-6.3L21 8M21 3v5h-5M21 12a9 9 0 0 1-15.5 6.3L3 16M3 21v-5h5';

export type PaymentRowProps = {
  payment: Payment;
  /** «حاول مرة أخرى» on FAILED / EXPIRED rows. Hidden when not set. */
  onRetry?: (payment: Payment) => void;
};

/**
 * One payment of «دفعاتي»: reference + date, package + points, price, status. A 4-column row on
 * wide screens, two rows of two on narrow ones (design `ProfileMeMobile`).
 */
export function PaymentRow({ payment, onRetry }: PaymentRowProps) {
  const status = PAYMENT_STATUS[payment.status];

  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2.5 border-b border-border-subtle px-1 py-3.5 last:border-b-0 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_minmax(0,0.9fr)_minmax(0,1.3fr)]">
      <span className="flex min-w-0 flex-col gap-0.5">
        <b dir="ltr" className="text-start font-latin text-[13px] font-semibold">
          {paymentRef(payment.id)}
        </b>
        <time dateTime={payment.createdAt} className="text-xs text-muted-foreground">
          {formatDateTime(payment.createdAt)}
        </time>
      </span>
      <b dir="ltr" className="text-end font-latin text-sm md:order-3 md:text-start">
        {formatPrice(payment.priceCents, payment.currency)}{' '}
        <span className="font-medium text-muted-foreground">{payment.currency}</span>
      </b>
      <span className="flex flex-col gap-0.5 md:order-2">
        <b className="text-sm">{payment.package.nameAr}</b>
        <span className="text-xs text-muted-foreground">
          <bdi dir="ltr" className="font-latin">
            {formatPoints(payment.points)}
          </bdi>{' '}
          نقطة
        </span>
      </span>
      <span className="flex flex-wrap items-center justify-end gap-2.5 md:order-4">
        <StatusBadge variant={status.variant}>{status.label}</StatusBadge>
        {payment.method === 'SHAM_CASH' && payment.status === 'PENDING' && (
          <Link
            to={ROUTES.checkoutSham(payment.id)}
            className="inline-flex h-8 items-center rounded-md border border-input bg-background px-3 text-sm font-medium hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            أكمل الدفع
          </Link>
        )}
        {onRetry && canRetryPayment(payment) && (
          <Button variant="outline" size="sm" onClick={() => onRetry(payment)}>
            <WalletIcon d={RETRY_ICON} className="size-3.5" />
            حاول مرة أخرى
          </Button>
        )}
      </span>
    </li>
  );
}
