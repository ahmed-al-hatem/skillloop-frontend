import { Link } from 'react-router';
import { Button } from '@/shared/components/ui/Button';
import { PointsAmount } from '@/shared/components/ui/PointsAmount';
import { ROUTES } from '@/shared/constants/routes';
import { cn } from '@/shared/lib/cn';
import { formatPoints } from '@/shared/lib/format';
import { formatPrice } from '../lib/payments';
import { RESULT_COPY, type ResultState } from '../lib/paymentResult';
import type { Payment } from '../schemas/payment.schema';
import { WalletIcon } from './WalletIcon';

const RETRY_ICON =
  'M3 12a9 9 0 0 1 15.5-6.3L21 8M21 3v5h-5M21 12a9 9 0 0 1-15.5 6.3L3 16M3 21v-5h5';
const primaryLink =
  'inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4.5 font-bold text-primary-foreground hover:bg-primary/90';
const outlineLink =
  'inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-input bg-background px-4 font-semibold hover:bg-accent';

export type PaymentResultCardProps = {
  payment: Payment;
  state: ResultState;
  /** Available balance after a paid purchase, from `GET /wallet` (never computed here). */
  pointsAvailable?: number;
  onCheckAgain: () => void;
  isChecking: boolean;
};

/** The outcome of one purchase after the gateway, with what to do next. */
export function PaymentResultCard({
  payment,
  state,
  pointsAvailable,
  onCheckAgain,
  isChecking,
}: PaymentResultCardProps) {
  const copy = RESULT_COPY[state];
  const returnTo = payment.returnTo;
  const wallet = ROUTES.profileTab('wallet');

  return (
    <div className="flex flex-col gap-4 rounded-[18px] border border-border bg-surface-raised p-6">
      <div
        role="status"
        aria-live="polite"
        className="flex flex-col items-center gap-2.5 pt-3 pb-1 text-center"
      >
        <span className={cn('flex size-16 items-center justify-center rounded-full', copy.tone)}>
          <WalletIcon
            d={copy.icon}
            className={cn('size-7.5', state === 'checking' && 'animate-spin')}
          />
        </span>
        <h1 className="text-lg font-bold">{copy.title}</h1>
        <p className="max-w-[400px] text-[13.5px] leading-[1.8] text-muted-foreground">
          {state === 'paid' ? (
            <>
              أُضيفت{' '}
              <bdi dir="ltr" className="font-latin">
                {formatPoints(payment.points)}
              </bdi>{' '}
              نقطة إلى رصيدك.
              {pointsAvailable !== undefined && (
                <>
                  {' '}
                  رصيدك المتاح الآن{' '}
                  <PointsAmount
                    value={pointsAvailable}
                    className="align-middle font-bold text-foreground"
                  />
                </>
              )}
            </>
          ) : (
            copy.body
          )}
        </p>
        {state === 'failed' && payment.failureReason && (
          <p className="text-xs text-muted-foreground">السبب: {payment.failureReason}</p>
        )}
      </div>
      {state === 'paid' && returnTo && (
        <p className="rounded-xl bg-accent px-3 py-2.5 text-center text-[13px] leading-relaxed">
          ارجع إلى حيث كنت واضغط «تأكيد الحجز» مرة أخرى إن كنت تحجز خدمة.
        </p>
      )}
      <div className="flex items-center justify-between gap-2.5 rounded-xl bg-muted px-3.5 py-3 text-[13px]">
        <span className="text-muted-foreground">الباقة</span>
        <b className="flex flex-wrap items-center justify-end gap-x-1.5">
          {payment.package.nameAr} ·
          <PointsAmount value={payment.points} />·
          <bdi dir="ltr" className="font-latin">
            {formatPrice(payment.priceCents, payment.currency)} {payment.currency}
          </bdi>
        </b>
      </div>
      <div className="flex flex-wrap justify-center gap-2.5 pt-1">
        {state === 'checking' && (
          <Button variant="outline" className="h-11" disabled>
            بانتظار التأكيد…
          </Button>
        )}
        {state === 'stillPending' && (
          <>
            <Link to={wallet} className={outlineLink}>
              اذهب إلى محفظتي
            </Link>
            <Button className="h-11 font-bold" isLoading={isChecking} onClick={onCheckAgain}>
              تحقق مرة أخرى
            </Button>
          </>
        )}
        {state === 'paid' &&
          (returnTo ? (
            <>
              <Link to={wallet} className={outlineLink}>
                محفظتي
              </Link>
              <Link to={returnTo} className={primaryLink}>
                العودة إلى حيث كنت
              </Link>
            </>
          ) : (
            <Link to={wallet} className={primaryLink}>
              تم
            </Link>
          ))}
        {(state === 'failed' || state === 'expired') && (
          <>
            <Link to={wallet} className={outlineLink}>
              إغلاق
            </Link>
            <Link to={ROUTES.buyPoints} className={primaryLink}>
              <WalletIcon d={RETRY_ICON} />
              {state === 'failed' ? 'حاول مرة أخرى' : 'ابدأ دفعة جديدة'}
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
