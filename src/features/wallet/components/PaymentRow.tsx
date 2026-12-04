import { Link } from 'react-router';
import { Button } from '@/shared/components/ui/Button';
import { PointsAmount } from '@/shared/components/ui/PointsAmount';
import { StatusBadge } from '@/shared/components/ui/StatusBadge';
import { ROUTES } from '@/shared/constants/routes';
import { cn } from '@/shared/lib/cn';
import { formatDateTime } from '@/shared/lib/format';
import {
  canRetryPayment,
  formatPrice,
  PAYMENT_METHODS,
  PAYMENT_STATUS,
  paymentRef,
} from '../lib/payments';
import { WALLET_DUO } from '../lib/walletDuoIcons';
import type { Payment } from '../schemas/payment.schema';
import { WalletDuoIconSvg } from './WalletDuoIconSvg';
import { WalletIcon } from './WalletIcon';

const RETRY_ICON =
  'M3 12a9 9 0 0 1 15.5-6.3L21 8M21 3v5h-5M21 12a9 9 0 0 1-15.5 6.3L3 16M3 21v-5h5';

export type PaymentRowProps = {
  payment: Payment;
  /** «حاول مرة أخرى» on FAILED / EXPIRED / REJECTED rows. Hidden when not set. */
  onRetry?: (payment: Payment) => void;
};

/** Why the payment stopped, or what is left to do. Reasons are the API's own text. */
function paymentNote(payment: Payment) {
  switch (payment.status) {
    case 'FAILED':
      return payment.failureReason ?? 'لم يكتمل الدفع.';
    case 'REJECTED':
      return payment.rejectionReason ?? 'لم نتمكن من مطابقة التحويل.';
    case 'EXPIRED':
      return 'انتهت مهلة الدفع قبل إتمامه.';
    case 'PENDING':
      return payment.method === 'SHAM_CASH' ? 'لم يصلنا إثبات التحويل بعد.' : null;
    default:
      return null;
  }
}

/**
 * One payment of «دفعاتي», in the look of «سجل الحركات»: purchase tile, package + status label,
 * reference · method · date, points and price at the end, then why it stopped and the next step.
 */
export function PaymentRow({ payment, onRetry }: PaymentRowProps) {
  const status = PAYMENT_STATUS[payment.status];
  const stopped = canRetryPayment(payment);
  const completeSham = payment.method === 'SHAM_CASH' && payment.status === 'PENDING';
  const retry = onRetry && stopped;
  const note = paymentNote(payment);

  return (
    <li className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3.5 gap-y-2 rounded-2xl px-2 py-3 transition-colors duration-micro hover:bg-accent/40 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:px-3">
      <span
        className={cn(
          'flex size-12 items-center justify-center self-start rounded-2xl sm:self-center',
          stopped ? 'bg-muted text-muted-foreground' : 'bg-accent text-primary',
        )}
      >
        <WalletDuoIconSvg icon={WALLET_DUO.purchase} className="size-6" />
      </span>

      <span className="flex min-w-0 flex-col gap-1">
        <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <b className="text-[15px] font-bold">{payment.package.nameAr}</b>
          <StatusBadge icon={status.icon}>{status.label}</StatusBadge>
        </span>
        <span className="flex flex-wrap items-center gap-x-1.5 text-xs text-muted-foreground">
          <bdi dir="ltr" className="font-latin font-semibold text-soft-foreground">
            {paymentRef(payment.id)}
          </bdi>
          {payment.method && <span>· {PAYMENT_METHODS[payment.method].label}</span>}
          <span aria-hidden="true">·</span>
          <time dateTime={payment.createdAt}>{formatDateTime(payment.createdAt)}</time>
        </span>
      </span>

      <span className="col-start-2 flex items-center gap-2.5 justify-self-start sm:col-start-3 sm:flex-col sm:items-end sm:gap-1 sm:justify-self-end">
        <PointsAmount
          value={payment.points}
          className={cn(
            'rounded-full px-3 py-1 text-[15px] font-extrabold',
            stopped ? 'bg-muted text-muted-foreground' : 'bg-brand-lime/20',
          )}
        />
        <span dir="ltr" className="font-latin text-[13px] text-muted-foreground">
          <b className="font-bold text-foreground">
            {formatPrice(payment.priceCents, payment.currency)}
          </b>{' '}
          {payment.currency}
        </span>
      </span>

      {(note || completeSham || retry) && (
        <div className="col-span-full flex flex-wrap items-center gap-3 rounded-2xl bg-muted/70 px-3.5 py-2.5 sm:col-start-2">
          {note && (
            <span className="min-w-0 flex-1 text-[13px] font-semibold text-soft-foreground">
              {note}
            </span>
          )}
          {completeSham && (
            <Link
              to={ROUTES.checkoutSham(payment.id)}
              className="ms-auto inline-flex h-8 items-center rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground transition-colors duration-micro hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              أكمل الدفع
            </Link>
          )}
          {retry && (
            <Button
              variant="outline"
              size="sm"
              className="ms-auto"
              onClick={() => onRetry(payment)}
            >
              <WalletIcon d={RETRY_ICON} className="size-3.5" />
              حاول مرة أخرى
            </Button>
          )}
        </div>
      )}
    </li>
  );
}
