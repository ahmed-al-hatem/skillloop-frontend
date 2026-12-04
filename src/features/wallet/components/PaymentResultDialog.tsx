import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';
import { Navigate } from 'react-router';
import { meQueryKey } from '@/features/auth';
import { toApiError } from '@/shared/api/client';
import { ErrorState } from '@/shared/components/ErrorState';
import { Button } from '@/shared/components/ui/Button';
import { Dialog } from '@/shared/components/ui/Dialog';
import { Skeleton } from '@/shared/components/ui/Skeleton';
import { ROUTES } from '@/shared/constants/routes';
import { PAYMENT_POLL_MAX, paymentsKeys, usePayment } from '../api/payments.queries';
import { useWallet, walletKeys } from '../api/wallet.queries';
import { useCelebrateArrival } from '../hooks/useCelebrateArrival';
import { claimPaidCelebration } from '../lib/paidCelebration';
import type { ResultState } from '../lib/paymentResult';
import type { Payment } from '../schemas/payment.schema';
import { PaymentResultCard } from './PaymentResultCard';
import { WalletIcon } from './WalletIcon';

const STATE: Record<Exclude<Payment['status'], 'PENDING'>, ResultState> = {
  PAID: 'paid',
  FAILED: 'failed',
  EXPIRED: 'expired',
  PENDING_VERIFICATION: 'pendingVerification',
  REJECTED: 'rejected',
};

export type PaymentResultDialogProps = {
  paymentId: string;
  /** The gateway's cancel link comes back with `?cancelled=1`. */
  cancelled?: boolean;
  onClose: () => void;
  onRetry: (payment: Payment) => void;
};

/**
 * The result of one purchase as a modal (`GET /payments/{id}`). Points are added only by the
 * gateway's webhook, so a PENDING payment is asked again every 2 s for up to 60 s. Once PAID, the
 * balance (`wallet`) and `me` are refreshed, and coins fly from the result to the header balance
 * (once per purchase, right after it was paid). Esc, × and the backdrop close it, except while checking.
 */
export function PaymentResultDialog({
  paymentId,
  cancelled = false,
  onClose,
  onRetry,
}: PaymentResultDialogProps) {
  const queryClient = useQueryClient();
  const payment = usePayment(paymentId, { pollWhilePending: true });
  const status = payment.data?.status;
  const wallet = useWallet({ enabled: status === 'PAID' });
  const iconRef = useRef<HTMLSpanElement>(null);
  const celebrateArrival = useCelebrateArrival();

  // Before the refresh below: it holds the header on the old balance until the coins land.
  useEffect(() => {
    if (status !== 'PAID' || !payment.data || !claimPaidCelebration(payment.data)) return;
    void celebrateArrival(iconRef.current, payment.data.points);
  }, [status, payment.data, celebrateArrival]);

  useEffect(() => {
    if (status !== 'PAID') return;
    void queryClient.invalidateQueries({ queryKey: walletKeys.all });
    void queryClient.invalidateQueries({ queryKey: meQueryKey });
    void queryClient.invalidateQueries({ queryKey: paymentsKeys.all, type: 'inactive' });
  }, [status, queryClient]);

  const data = payment.data;
  // A Sham Cash payment still waiting for its proof belongs on the transfer page.
  if (data?.method === 'SHAM_CASH' && data.status === 'PENDING')
    return <Navigate replace to={ROUTES.checkoutSham(data.id)} />;

  // Re-read on every update so "gave up" shows once the last poll comes back still PENDING.
  const polls = queryClient.getQueryState(paymentsKeys.detail(paymentId))?.dataUpdateCount ?? 0;
  const state: ResultState | null = !data
    ? null
    : data.status === 'PENDING'
      ? cancelled
        ? 'cancelled'
        : polls > PAYMENT_POLL_MAX && payment.dataUpdatedAt > 0
          ? 'stillPending'
          : 'checking'
      : STATE[data.status];
  const locked = state === 'checking';

  function renderBody() {
    if (payment.isPending)
      return (
        <div aria-busy="true" aria-label="جارٍ التحميل" className="flex flex-col gap-4.5 pt-3">
          <Skeleton className="mx-auto size-16 rounded-full" />
          <Skeleton className="mx-auto h-5 w-40" />
          <Skeleton className="h-12 rounded-xl" />
        </div>
      );
    if (!data || !state) {
      const { code } = toApiError(payment.error);
      const missing = code === 'NOT_FOUND' || code === 'FORBIDDEN';
      return (
        <div className="flex flex-col items-center gap-3 pt-3">
          <ErrorState
            title={missing ? 'لم نجد هذه الدفعة' : 'تعذّر تحميل حالة الدفع'}
            message={missing ? 'تأكد من الرابط، أو تابع دفعاتك من محفظتك.' : undefined}
            error={payment.error}
            onRetry={missing ? undefined : () => void payment.refetch()}
            isRetrying={payment.isRefetching}
          />
          <Button variant="outline" className="h-11 rounded-[10px]" onClick={onClose}>
            إغلاق
          </Button>
        </div>
      );
    }
    return (
      <PaymentResultCard
        payment={data}
        state={state}
        pointsAvailable={wallet.data?.pointsAvailable}
        iconRef={iconRef}
        onCheckAgain={() => void payment.refetch()}
        isChecking={payment.isFetching}
        onClose={onClose}
        onRetry={onRetry}
      />
    );
  }

  return (
    <Dialog
      open
      onOpenChange={onClose}
      dismissible={!locked}
      title="حالة الدفع"
      className="relative mt-[max(0px,calc((100dvh-28rem)/2-1rem))] max-w-[520px] self-start rounded-[20px] p-5 sm:px-8 sm:py-7 [&>div:first-child]:sr-only"
    >
      {!locked && (
        <button
          type="button"
          aria-label="إغلاق"
          onClick={onClose}
          className="absolute end-4 top-4 flex size-10 items-center justify-center rounded-[10px] bg-muted text-foreground hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <WalletIcon d="M6 6l12 12M18 6 6 18" className="size-4" />
        </button>
      )}
      {renderBody()}
    </Dialog>
  );
}
