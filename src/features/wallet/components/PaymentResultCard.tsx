import type { ReactNode, Ref } from 'react';
import { Link } from 'react-router';
import { Button } from '@/shared/components/ui/Button';
import { PointsAmount } from '@/shared/components/ui/PointsAmount';
import { ROUTES } from '@/shared/constants/routes';
import { cn } from '@/shared/lib/cn';
import { formatDateTime, formatPoints } from '@/shared/lib/format';
import { paymentDestination } from '../lib/buyErrors';
import { PAYMENT_METHODS, formatPrice, paymentRef } from '../lib/payments';
import { RESULT_COPY, type ResultState } from '../lib/paymentResult';
import type { Payment } from '../schemas/payment.schema';
import { PaymentTimeline } from './PaymentTimeline';
import { WalletIcon } from './WalletIcon';

const RETRY_ICON =
  'M3 12a9 9 0 0 1 15.5-6.3L21 8M21 3v5h-5M21 12a9 9 0 0 1-15.5 6.3L3 16M3 21v-5h5';
const btn = 'h-11 rounded-[10px]';
const primaryLink =
  'inline-flex h-11 items-center justify-center gap-2 rounded-[10px] bg-primary px-4.5 font-bold text-primary-foreground hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none';

/** States the design shows as a compact summary (the package only); Sham Cash ones keep full details. */
const COMPACT: readonly ResultState[] = ['checking', 'paid', 'failed', 'expired', 'cancelled'];

export type PaymentResultCardProps = {
  payment: Payment;
  state: ResultState;
  /** Available balance after a paid purchase, from `GET /wallet` (never computed here). */
  pointsAvailable?: number;
  /** The status icon: where the coins of a paid purchase fly from. */
  iconRef?: Ref<HTMLSpanElement>;
  onCheckAgain: () => void;
  isChecking: boolean;
  /** Closes the modal that holds this card. */
  onClose: () => void;
  /** «حاول مرة أخرى» / «ابدأ دفعة جديدة»: reopens the package picker on this payment's package (and `returnTo`). */
  onRetry: (payment: Payment) => void;
};

type Row = { label: string; value: ReactNode };

function Latin({ children }: { children: ReactNode }) {
  return (
    <bdi dir="ltr" className="font-latin">
      {children}
    </bdi>
  );
}

/** The content of the payment-result modal: the outcome of one purchase (card or Sham Cash), what we know about it, and what to do next. */
export function PaymentResultCard({
  payment,
  state,
  pointsAvailable,
  iconRef,
  onCheckAgain,
  isChecking,
  onClose,
  onRetry,
}: PaymentResultCardProps) {
  const copy = RESULT_COPY[state];
  const compact = COMPACT.includes(state);
  const returnTo = paymentDestination(payment.returnTo);
  const method = payment.method ?? 'STRIPE';
  // The design's failed state has no reason; only a rejected Sham Cash transfer explains itself.
  const reason = state === 'rejected' ? payment.rejectionReason : null;
  const price = `${formatPrice(payment.priceCents, payment.currency)} ${payment.currency}`;

  const rows: Row[] = [
    {
      label: 'الباقة',
      value: (
        <>
          {payment.package.nameAr} · <Latin>{formatPoints(payment.points)}</Latin> نقطة
          {compact && (
            <>
              {' '}
              · <Latin>{price}</Latin>
            </>
          )}
        </>
      ),
    },
    ...(compact
      ? []
      : [
          { label: 'المبلغ', value: <Latin>{price}</Latin> },
          { label: 'طريقة الدفع', value: PAYMENT_METHODS[method].label },
          {
            label: 'رقم المرجع',
            value: <Latin>{payment.instructions?.reference ?? paymentRef(payment.id)}</Latin>,
          },
          ...(payment.transactionId
            ? [{ label: 'رقم العملية', value: <Latin>{payment.transactionId}</Latin> }]
            : []),
          ...(state === 'pendingVerification' && payment.submittedAt
            ? [{ label: 'تاريخ الإرسال', value: formatDateTime(payment.submittedAt) }]
            : []),
        ]),
  ];

  return (
    <div className="flex flex-col gap-4.5">
      <div
        role="status"
        aria-live="polite"
        className="flex flex-col items-center gap-2.5 pt-3 pb-1 text-center"
      >
        <span
          ref={iconRef}
          className={cn('flex size-16 items-center justify-center rounded-full', copy.tone)}
        >
          <WalletIcon
            d={copy.icon}
            className={cn(
              'size-7.5',
              state === 'checking' && 'animate-spin motion-reduce:animate-none',
            )}
          />
        </span>
        <p className="text-lg font-bold">{copy.title}</p>
        <p className="max-w-[400px] text-[13.5px] leading-[1.8] text-muted-foreground">
          {state === 'paid' ? (
            <>
              أُضيفت <Latin>{formatPoints(payment.points)}</Latin> نقطة إلى رصيدك.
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
      </div>

      {reason && (
        <div className="flex flex-col gap-0.5 rounded-xl bg-danger-muted px-4 py-3">
          <b className="text-[13px] text-danger">سبب الرفض</b>
          <span className="text-sm leading-[1.7]">{reason}</span>
        </div>
      )}

      {state === 'pendingVerification' && <PaymentTimeline />}

      {state === 'paid' && returnTo && (
        <p className="rounded-[10px] bg-accent px-3 py-2.5 text-center text-[13px] leading-[1.7]">
          ارجع إلى الخدمة واضغط «تأكيد الحجز» مرة أخرى.
        </p>
      )}

      <dl className="divide-y divide-border-subtle rounded-xl bg-muted px-3.5 text-[13px]">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-3 py-3">
            <dt className="shrink-0 text-muted-foreground">{row.label}</dt>
            <dd className="min-w-0 text-end font-semibold break-words">{row.value}</dd>
          </div>
        ))}
      </dl>

      {state === 'rejected' && (
        <p className="text-center text-xs leading-[1.7] text-muted-foreground">
          إن كنت حوّلت المبلغ الصحيح، أرفق إشعاراً أوضح أو راسل الدعم مع رقم المرجع.
        </p>
      )}

      <div className="flex flex-wrap justify-center gap-2.5 pt-1 max-sm:flex-col-reverse max-sm:[&>*]:w-full">
        {state === 'checking' && (
          <Button variant="outline" className={btn} disabled>
            بانتظار التأكيد…
          </Button>
        )}
        {state === 'stillPending' && (
          <>
            <Button variant="outline" className={btn} onClick={onClose}>
              إغلاق
            </Button>
            <Button className={cn(btn, 'font-bold')} isLoading={isChecking} onClick={onCheckAgain}>
              تحقق مرة أخرى
            </Button>
          </>
        )}
        {state === 'pendingVerification' && (
          <>
            <Button variant="outline" className={btn} onClick={onClose}>
              العودة إلى المحفظة
            </Button>
            <Button className={cn(btn, 'font-bold')} isLoading={isChecking} onClick={onCheckAgain}>
              تحديث الحالة
            </Button>
          </>
        )}
        {state === 'paid' &&
          (returnTo ? (
            <Link to={returnTo} className={primaryLink}>
              العودة إلى الخدمة
            </Link>
          ) : (
            <Button className={cn(btn, 'px-5 font-bold')} onClick={onClose}>
              تم
            </Button>
          ))}
        {state === 'rejected' && (
          <>
            <Link
              to={ROUTES.help}
              className={cn(
                btn,
                'inline-flex items-center justify-center rounded-[10px] border border-input bg-background px-4 font-semibold hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
              )}
            >
              تواصل مع الدعم
            </Link>
            <Link to={ROUTES.checkoutSham(payment.id)} className={primaryLink}>
              <WalletIcon d={RETRY_ICON} />
              إعادة إرسال الإثبات
            </Link>
          </>
        )}
        {(state === 'failed' || state === 'expired' || state === 'cancelled') && (
          <>
            <Button variant="outline" className={btn} onClick={onClose}>
              إغلاق
            </Button>
            <Button className={cn(btn, 'px-4.5 font-bold')} onClick={() => onRetry(payment)}>
              <WalletIcon d={RETRY_ICON} />
              {state === 'expired' ? 'ابدأ دفعة جديدة' : 'حاول مرة أخرى'}
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
