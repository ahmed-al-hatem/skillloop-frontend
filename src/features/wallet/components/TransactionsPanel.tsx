import { useState } from 'react';
import { EmptyState } from '@/shared/components/EmptyState';
import { ErrorState } from '@/shared/components/ErrorState';
import { Button } from '@/shared/components/ui/Button';
import { useWalletTransactions } from '../api/wallet.queries';
import {
  groupTransactions,
  TRANSACTION_FILTERS,
  TRANSACTION_TYPE,
  WALLET_ICONS,
} from '../lib/transactionTypes';
import { TRANSACTION_DUO } from '../lib/walletDuoIcons';
import type { TransactionType } from '../schemas/transaction.schema';
import { FilterChips } from './FilterChips';
import { TransactionItem } from './TransactionItem';
import { WalletIcon } from './WalletIcon';
import { WalletListSkeleton } from './WalletListSkeleton';

/** «سجل الحركات»: type chips, the list newest first, and «حمّل المزيد». */
export function TransactionsPanel() {
  const [type, setType] = useState<TransactionType | null>(null);
  const list = useWalletTransactions(type);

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
    if (items.length === 0 && type)
      return (
        <EmptyState
          variant="filtered"
          title={`لا توجد حركات من نوع «${TRANSACTION_TYPE[type].label}»`}
          description="جرّب نوعاً آخر أو اعرض الكل."
          onClearFilters={() => setType(null)}
        />
      );
    if (items.length === 0)
      return (
        <EmptyState
          icon={<WalletIcon d={WALLET_ICONS.wallet} className="size-6.5" />}
          title="لا حركات في محفظتك بعد"
          description="عندما تحجز خدمة أو تكسب نقاطاً أو تشتريها، تظهر الحركة هنا."
        />
      );

    return (
      <>
        <div className="flex flex-col gap-4">
          {groupTransactions(items).map((group) => (
            <section key={group.label} aria-label={group.label} className="flex flex-col gap-1.5">
              <h4 className="self-start rounded-full bg-accent px-3.5 py-1 text-[13px] font-extrabold text-primary">
                {group.label}
              </h4>
              <ul className="flex flex-col gap-1">
                {group.items.map((t) => (
                  <TransactionItem key={t.id} transaction={t} />
                ))}
              </ul>
            </section>
          ))}
        </div>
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
        label="تصفية حسب النوع"
        options={TRANSACTION_FILTERS.map((f) => ({
          value: f.type,
          label: f.label,
          icon: TRANSACTION_DUO[f.type],
        }))}
        value={type}
        onChange={setType}
      />
      {renderList()}
    </div>
  );
}
