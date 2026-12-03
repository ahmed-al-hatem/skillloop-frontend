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
const primaryLink =
  'inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4.5 font-bold text-primary-foreground hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none';
const outlineLink =
  'inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-input bg-background px-4 font-semibold hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none';

export type PaymentResultCardProps = {
  payment: Payment;
  state: ResultState;
  /** Available balance after a paid purchase, from `GET /wallet` (never computed here). */
  pointsAvailable?: number;
  onCheckAgain: () => void;
  isChecking: boolean;
};

/** The outcome of one purchase (card or Sham Cash), what we know about it, and what to do next. */
export function PaymentResultCard({
  payment,
  state,
  pointsAvailable,
  onCheckAgain,
  isChecking,
}: PaymentResultCardProps) {
  const copy = RESULT_COPY[state];
  const returnTo = paymentDestination(payment.returnTo);
  const wallet = ROUTES.profileTab('wallet');
  const retry = ROUTES.checkoutPackage(payment.package.id, returnTo ?? undefined);
  const method = payment.method ?? 'STRIPE';
  const reason =
    state === 'failed'
      ? payment.failureReason
      : state === 'rejected'
        ? payment.rejectionReason
        : null;

  const rows: { label: string; value: string; latin?: boolean }[] = [
    { label: 'الباقة', value: `${payment.package.nameAr} · ${formatPoints(payment.points)} نقطة` },
    {
      label: 'المبلغ',
      value: `${formatPrice(payment.priceCents, payment.currency)} ${payment.currency}`,
      latin: true,
    },
    { label: 'طريقة الدفع', value: PAYMENT_METHODS[method].label },
    {
      label: 'رقم المرجع',
      value: payment.instructions?.reference ?? paymentRef(payment.id),
      latin: true,
    },
    ...(payment.transactionId
      ? [{ label: 'رقم العملية', value: payment.transactionId, latin: true }]
      : []),
    ...(state === 'pendingVerification' && payment.submittedAt
      ? [{ label: 'تاريخ الإرسال', value: formatDateTime(payment.submittedAt) }]
      : []),
    ...(state === 'paid' && payment.paidAt
      ? [{ label: 'التاريخ', value: formatDateTime(payment.paidAt) }]
      : []),
  ];

  return (
    <div className="flex flex-col gap-5 rounded-[18px] border border-border bg-surface-raised p-5 shadow-sm sm:p-7">
      <div
        role="status"
        aria-live="polite"
        className="flex flex-col items-center gap-2.5 pt-3 pb-1 text-center"
      >
        <span className={cn('flex size-16 items-center justify-center rounded-full', copy.tone)}>
          <WalletIcon
            d={copy.icon}
            className={cn(
              'size-7.5',
              state === 'checking' && 'animate-spin motion-reduce:animate-none',
            )}
          />
        </span>
        <h1 className="text-lg font-bold">{copy.title}</h1>
        <p className="max-w-[420px] text-[13.5px] leading-[1.8] text-muted-foreground">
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
      </div>

      {reason && (
        <div className="flex flex-col gap-0.5 rounded-xl bg-danger-muted px-4 py-3">
          <b className="text-[13px] text-danger">
            {state === 'rejected' ? 'سبب الرفض' : 'سبب الفشل'}
          </b>
          <span className="text-sm leading-[1.7]">{reason}</span>
        </div>
      )}

      {state === 'pendingVerification' && <PaymentTimeline />}

      {state === 'paid' && returnTo && (
        <p className="rounded-xl bg-accent px-3 py-2.5 text-center text-[13px] leading-relaxed">
          ارجع إلى حيث كنت واضغط «تأكيد الحجز» مرة أخرى إن كنت تحجز خدمة.
        </p>
      )}

      <dl className="divide-y divide-border-subtle rounded-xl bg-muted px-3.5 text-[13px]">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-3 py-2.5">
            <dt className="shrink-0 text-muted-foreground">{row.label}</dt>
            <dd className="min-w-0 text-end font-bold break-words">
              {row.latin ? (
                <bdi dir="ltr" className="font-latin">
                  {row.value}
                </bdi>
              ) : (
                row.value
              )}
            </dd>
          </div>
        ))}
      </dl>

      {state === 'checking' && (
        <p className="text-center text-xs text-muted-foreground">
          لن تُضاف النقاط قبل أن يؤكد الخادم الدفع.
        </p>
      )}
      {state === 'rejected' && (
        <p className="text-center text-xs leading-[1.7] text-muted-foreground">
          إن كنت حوّلت المبلغ الصحيح، أرفق إشعاراً أوضح أو راسل الدعم مع رقم المرجع.
        </p>
      )}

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
        {state === 'pendingVerification' && (
          <>
            <Link to={wallet} className={outlineLink}>
              العودة إلى المحفظة
            </Link>
            <Button className="h-11 font-bold" isLoading={isChecking} onClick={onCheckAgain}>
              تحديث الحالة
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
            <>
              <Link to={ROUTES.skills} className={outlineLink}>
                تصفّح المهارات
              </Link>
              <Link to={wallet} className={primaryLink}>
                الذهاب إلى المحفظة
              </Link>
            </>
          ))}
        {state === 'rejected' && (
          <>
            <Link to={ROUTES.help} className={outlineLink}>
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
            <Link to={wallet} className={outlineLink}>
              {state === 'expired' ? 'العودة إلى المحفظة' : 'إغلاق'}
            </Link>
            <Link to={retry} className={primaryLink}>
              <WalletIcon d={RETRY_ICON} />
              {state === 'expired' ? 'ابدأ دفعة جديدة' : 'إعادة محاولة الدفع'}
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
