import { useState } from 'react';
import { env } from '@/config/env';
import { EmptyState } from '@/shared/components/EmptyState';
import { ErrorState } from '@/shared/components/ErrorState';
import { Button } from '@/shared/components/ui/Button';
import { usePayments } from '../api/payments.queries';
import { PAYMENT_STATUS, paymentFilters } from '../lib/payments';
import { WALLET_ICONS } from '../lib/transactionTypes';
import type { Payment, PaymentStatus } from '../schemas/payment.schema';
import { FilterChips } from './FilterChips';
import { PaymentRow } from './PaymentRow';
import { WalletIcon } from './WalletIcon';
import { WalletListSkeleton } from './WalletListSkeleton';

export type PaymentsPanelProps = {
  /** Starts a new purchase of a failed / expired payment's package. */
  onRetry?: (payment: Payment) => void;
};

/** «دفعاتي»: status chips and my points purchases (`GET /payments`), newest first. */
export function PaymentsPanel({ onRetry }: PaymentsPanelProps) {
  const [status, setStatus] = useState<PaymentStatus | null>(null);
  const list = usePayments(status);

  function renderList() {
    if (list.isPending) return <WalletListSkeleton />;
    if (list.isError)
      return (
        <ErrorState
          error={list.error}
          onRetry={() => void list.refetch()}
          isRetrying={list.isRefetching}
        />
      );

    const items = list.data.pages.flatMap((page) => page.data);
    if (items.length === 0 && status)
      return (
        <EmptyState
          variant="filtered"
          title={`لا توجد دفعات بحالة «${PAYMENT_STATUS[status].label}»`}
          description="جرّب حالة أخرى أو اعرض الكل."
          onClearFilters={() => setStatus(null)}
        />
      );
    if (items.length === 0)
      return (
        <EmptyState
          icon={<WalletIcon d={WALLET_ICONS.card} className="size-6.5" />}
          title="لا دفعات بعد"
          description="عندما تشتري نقاطاً تظهر عملية الدفع هنا مع حالتها."
        />
      );

    return (
      <>
        <div
          aria-hidden="true"
          className="hidden grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_minmax(0,0.9fr)_minmax(0,1.3fr)] gap-x-3 border-b border-border px-1 pb-2 text-xs font-semibold text-muted-foreground md:grid"
        >
          <span>العملية</span>
          <span>الباقة</span>
          <span>المبلغ</span>
          <span className="text-end">الحالة</span>
        </div>
        <ul aria-label="دفعاتي">
          {items.map((p) => (
            <PaymentRow key={p.id} payment={p} onRetry={onRetry} />
          ))}
        </ul>
        {list.hasNextPage && (
          <Button
            variant="outline"
            className="mt-1.5 self-center"
            isLoading={list.isFetchingNextPage}
            onClick={() => void list.fetchNextPage()}
          >
            حمّل المزيد
          </Button>
        )}
      </>
    );
  }

  return (
    <div className="flex flex-col gap-3.5">
      <FilterChips
        label="تصفية حسب الحالة"
        options={paymentFilters(env.USE_MOCKS)}
        value={status}
        onChange={setStatus}
      />
      {renderList()}
    </div>
  );
}
