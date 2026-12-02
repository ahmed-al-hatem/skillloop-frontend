import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { Link, useParams } from 'react-router';
import { meQueryKey } from '@/features/auth';
import { toApiError } from '@/shared/api/client';
import { ErrorState } from '@/shared/components/ErrorState';
import { Skeleton } from '@/shared/components/ui/Skeleton';
import { ROUTES } from '@/shared/constants/routes';
import { PAYMENT_POLL_MAX, paymentsKeys, usePayment } from '../api/payments.queries';
import { useWallet, walletKeys } from '../api/wallet.queries';
import { PaymentResultCard } from '../components/PaymentResultCard';
import type { ResultState } from '../lib/paymentResult';
import type { Payment } from '../schemas/payment.schema';

const STATE: Record<Exclude<Payment['status'], 'PENDING'>, ResultState> = {
  PAID: 'paid',
  FAILED: 'failed',
  EXPIRED: 'expired',
};

/**
 * `/me/payments/:id` — where the gateway sends the member back (`GET /payments/{id}`). Points are
 * added only by the gateway's webhook, so a PENDING payment is asked again a few times. Once PAID,
 * the balance (`wallet`) and `me` are refreshed.
 */
export function PaymentResultPage() {
  const { id } = useParams();
  const queryClient = useQueryClient();
  const payment = usePayment(id, { pollWhilePending: true });
  const status = payment.data?.status;
  const wallet = useWallet({ enabled: status === 'PAID' });

  useEffect(() => {
    if (status !== 'PAID') return;
    void queryClient.invalidateQueries({ queryKey: walletKeys.all });
    void queryClient.invalidateQueries({ queryKey: meQueryKey });
    void queryClient.invalidateQueries({ queryKey: paymentsKeys.all, type: 'inactive' });
  }, [status, queryClient]);

  function render() {
    if (payment.isPending)
      return (
        <div aria-busy="true" aria-label="جارٍ التحميل" className="flex flex-col gap-4">
          <Skeleton className="mx-auto size-16 rounded-full" />
          <Skeleton className="h-[180px] rounded-[18px]" />
        </div>
      );
    if (payment.isError) {
      const { code } = toApiError(payment.error);
      const missing = code === 'NOT_FOUND' || code === 'FORBIDDEN';
      return (
        <div className="flex flex-col items-center gap-3">
          <ErrorState
            title={missing ? 'لم نجد هذه الدفعة' : 'تعذّر تحميل حالة الدفع'}
            message={missing ? 'تأكد من الرابط، أو تابع دفعاتك من محفظتك.' : undefined}
            error={payment.error}
            onRetry={missing ? undefined : () => void payment.refetch()}
            isRetrying={payment.isRefetching}
          />
          <Link
            to={ROUTES.profileTab('wallet')}
            className="text-sm font-semibold text-primary underline underline-offset-4"
          >
            اذهب إلى محفظتي
          </Link>
        </div>
      );
    }

    const data = payment.data;
    // Re-read on every update so "gave up" shows once the last poll comes back still PENDING.
    const polls = queryClient.getQueryState(paymentsKeys.detail(data.id))?.dataUpdateCount ?? 0;
    const state: ResultState =
      data.status === 'PENDING'
        ? polls > PAYMENT_POLL_MAX && payment.dataUpdatedAt > 0
          ? 'stillPending'
          : 'checking'
        : STATE[data.status];

    return (
      <PaymentResultCard
        payment={data}
        state={state}
        pointsAvailable={wallet.data?.pointsAvailable}
        onCheckAgain={() => void payment.refetch()}
        isChecking={payment.isFetching}
      />
    );
  }

  return (
    <>
      <title>حالة الدفع · SkillLoop</title>
      <div className="mx-auto w-full max-w-[520px] px-4 pt-10 pb-16">{render()}</div>
    </>
  );
}
