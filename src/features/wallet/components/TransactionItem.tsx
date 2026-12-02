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
    <li className="flex items-center gap-3.5 border-b border-border-subtle px-1.5 py-3 last:border-b-0">
      <span
        className={cn('flex size-11 flex-none items-center justify-center rounded-xl', meta.tone)}
      >
        <WalletIcon d={meta.icon} className="size-5" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <b className="text-sm">{meta.label}</b>
        {transaction.note && (
          <span className="truncate text-[12.5px] text-muted-foreground">{transaction.note}</span>
        )}
        <time dateTime={transaction.createdAt} className="text-xs text-muted-foreground/80">
          {formatDateTime(transaction.createdAt)}
        </time>
      </span>
      <span className="flex flex-none flex-col items-end gap-0.5">
        <span className="inline-flex items-center gap-1.5">
          {hold && <WalletIcon d={WALLET_ICONS.lock} className="size-3.5 text-muted-foreground" />}
          <PointsAmount
            value={value}
            signed={signed}
            className={cn('text-base font-bold', value > 0 && signed && 'text-success')}
          />
        </span>
        {hold && (
          <span className="rounded-md border border-dashed border-input px-2 text-[11.5px] font-semibold text-muted-foreground">
            من المتاح إلى المحجوز
          </span>
        )}
      </span>
    </li>
  );
}
