import { cn } from '@/shared/lib/cn';
import { ErrorState } from '@/shared/components/ErrorState';
import { PointsAmount } from '@/shared/components/ui/PointsAmount';
import { Skeleton } from '@/shared/components/ui/Skeleton';
import { useWallet } from '../api/wallet.queries';
import { WALLET_ICONS } from '../lib/transactionTypes';
import { WalletIcon } from './WalletIcon';

const card = 'flex flex-col gap-2 rounded-2xl p-4.5';
const step = 'inline-flex h-6.5 items-center rounded-full bg-muted px-2.5 text-xs font-semibold';

/** Available / held cards (`GET /wallet`, backend numbers only) and how points move on a booking. */
export function WalletBalance() {
  const wallet = useWallet();

  if (wallet.isError)
    return (
      <ErrorState
        title="تعذّر تحميل الرصيد"
        error={wallet.error}
        onRetry={() => void wallet.refetch()}
        isRetrying={wallet.isFetching}
        className="min-h-[15rem] justify-center sm:min-h-[8rem]"
      />
    );

  return (
    <>
      <div aria-busy={wallet.isPending} className="grid gap-3.5 sm:grid-cols-2">
        <div className={cn(card, 'border-[1.5px] border-primary bg-accent')}>
          <span className="text-sm font-semibold text-primary">متاحة للاستخدام الآن</span>
          {wallet.data ? (
            <PointsAmount
              value={wallet.data.pointsAvailable}
              size="md"
              className="text-[34px] leading-tight font-extrabold"
            />
          ) : (
            <div className="flex h-[42.5px] items-center">
              <Skeleton className="h-7 w-24" />
            </div>
          )}
          <span className="text-xs text-muted-foreground">تجمع النقاط المكتسبة والمشتراة.</span>
        </div>
        <div className={cn(card, 'border-[1.5px] border-dashed border-input')}>
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground">
            <WalletIcon d={WALLET_ICONS.lock} className="size-3.5" />
            محجوزة لحجوزات قيد المتابعة
          </span>
          {wallet.data ? (
            <PointsAmount
              value={wallet.data.pointsHeld}
              size="md"
              className="text-[34px] leading-tight font-extrabold"
            />
          ) : (
            <div className="flex h-[42.5px] items-center">
              <Skeleton className="h-7 w-24" />
            </div>
          )}
          <span className="text-xs text-muted-foreground">
            تُخصم عند الإتمام، وتعود إلى المتاح عند الرفض أو الإلغاء.
          </span>
        </div>
      </div>
      {/* The chain wraps as one piece, and on phones the last sentence takes its own line. */}
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs text-muted-foreground">
        <span>عند إنشاء حجز:</span>
        <span className="inline-flex items-center gap-2 whitespace-nowrap">
          <span className={cn(step, 'text-primary')}>المتاح</span>
          <WalletIcon d={WALLET_ICONS.arrow} className="size-3.5" />
          <span className="sr-only">ثم</span>
          <span className={cn(step, 'text-foreground')}>المحجوز</span>
          <WalletIcon d={WALLET_ICONS.arrow} className="size-3.5" />
          <span className="sr-only">ثم</span>
          <span className={cn(step, 'text-foreground/85')}>مستهلكة عند الإتمام</span>
        </span>
        <span aria-hidden="true" className="max-sm:hidden">
          ·
        </span>
        <span className="max-sm:basis-full">أو تعود إلى المتاح عند الرفض أو الإلغاء</span>
      </p>
    </>
  );
}
