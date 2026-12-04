import { PointsAmount } from '@/shared/components/ui/PointsAmount';
import { cn } from '@/shared/lib/cn';
import { formatDateTime } from '@/shared/lib/format';
import { TRANSACTION_TYPE, transactionAmount } from '../lib/transactionTypes';
import { TRANSACTION_DUO } from '../lib/walletDuoIcons';
import type { WalletTransaction } from '../schemas/transaction.schema';
import { WalletDuoIconSvg } from './WalletDuoIconSvg';

export type TransactionItemProps = {
  transaction: WalletTransaction;
};

/** One row of «سجل الحركات»: type, note, date and the amount as the API sends it. */
export function TransactionItem({ transaction }: TransactionItemProps) {
  const meta = TRANSACTION_TYPE[transaction.type];
  const icon = TRANSACTION_DUO[transaction.type];
  const { value, signed } = transactionAmount(transaction);
  const hold = transaction.type === 'BOOKING_HOLD';
  const gain = value > 0 && signed;

  // Amount pill: held = purple with «محجوزة», gain = green, the rest neutral.
  const pill = hold
    ? 'bg-accent text-primary'
    : gain
      ? 'bg-success-muted text-success'
      : 'bg-muted text-foreground';

  return (
    // Grid so the amount drops under the text on phones instead of squeezing the note.
    <li className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3.5 gap-y-2 rounded-2xl px-2 py-3 transition-colors duration-micro hover:bg-accent/40 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:px-3">
      <span
        className={cn(
          'flex size-12 items-center justify-center self-start rounded-2xl sm:self-center',
          meta.tone,
        )}
      >
        <WalletDuoIconSvg icon={icon} className="size-6" />
      </span>
      <span className="flex min-w-0 flex-col gap-0.5">
        <b className="text-[15px] font-bold">{meta.label}</b>
        {transaction.note && (
          <span className="truncate text-[13px] text-muted-foreground">{transaction.note}</span>
        )}
        <time dateTime={transaction.createdAt} className="text-xs text-muted-foreground">
          {formatDateTime(transaction.createdAt)}
        </time>
      </span>
      <span
        className={cn(
          'col-start-2 inline-flex items-center gap-1.5 justify-self-start rounded-full py-1.5 ps-3 pe-3.5 sm:col-start-3 sm:justify-self-end',
          pill,
        )}
      >
        <WalletDuoIconSvg icon={icon} />
        {hold && <span className="text-xs font-semibold">محجوزة</span>}
        <PointsAmount value={value} signed={signed} className="text-base font-extrabold" />
      </span>
    </li>
  );
}
