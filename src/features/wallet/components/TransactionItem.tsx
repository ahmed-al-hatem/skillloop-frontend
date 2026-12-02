import { PointsAmount } from '@/shared/components/ui/PointsAmount';
import { cn } from '@/shared/lib/cn';
import { formatDateTime } from '@/shared/lib/format';
import { TRANSACTION_TYPE, transactionAmount, WALLET_ICONS } from '../lib/transactionTypes';
import type { WalletTransaction } from '../schemas/transaction.schema';
import { WalletIcon } from './WalletIcon';

export type TransactionItemProps = {
  transaction: WalletTransaction;
};

/** One row of «سجل الحركات»: type, note, date and the amount as the API sends it. */
export function TransactionItem({ transaction }: TransactionItemProps) {
  const meta = TRANSACTION_TYPE[transaction.type];
  const { value, signed } = transactionAmount(transaction);
  const hold = transaction.type === 'BOOKING_HOLD';

  return (
    // Grid so the hold badge can sit under the amount on wide screens and get its own line on
    // phones, where beside the amount it would squeeze the note to a few letters.
    <li className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3.5 gap-y-1.5 border-b border-border-subtle px-1.5 py-3 last:border-b-0 sm:gap-y-0.5">
      <span
        className={cn(
          'flex size-11 items-center justify-center self-start rounded-xl sm:row-span-2 sm:self-center',
          meta.tone,
        )}
      >
        <WalletIcon d={meta.icon} className="size-5" />
      </span>
      <span className="flex min-w-0 flex-col gap-0.5 sm:row-span-2">
        <b className="text-sm">{meta.label}</b>
        {transaction.note && (
          <span className="truncate text-[12.5px] text-muted-foreground">{transaction.note}</span>
        )}
        <time dateTime={transaction.createdAt} className="text-xs text-muted-foreground">
          {formatDateTime(transaction.createdAt)}
        </time>
      </span>
      <span
        className={cn('inline-flex items-center gap-1.5 justify-self-end', hold && 'sm:self-end')}
      >
        {hold && <WalletIcon d={WALLET_ICONS.lock} className="size-3.5 text-muted-foreground" />}
        <PointsAmount
          value={value}
          signed={signed}
          className={cn('text-base font-bold', value > 0 && signed && 'text-success')}
        />
      </span>
      {hold && (
        <span className="col-span-2 col-start-2 justify-self-start rounded-md border border-dashed border-input px-2 text-[11.5px] font-semibold text-muted-foreground sm:col-span-1 sm:col-start-3 sm:self-start sm:justify-self-end">
          من المتاح إلى المحجوز
        </span>
      )}
    </li>
  );
}
