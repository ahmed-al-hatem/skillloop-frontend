import { Link } from 'react-router';
import { EmptyState } from '@/shared/components/EmptyState';
import { ErrorState } from '@/shared/components/ErrorState';
import { Skeleton } from '@/shared/components/ui/Skeleton';
import { useBuyPointsHref } from '../hooks/useBuyPointsHref';
import type { CheckoutPackage } from '../hooks/useCheckoutPackage';
import { WalletIcon } from './WalletIcon';

const BOX = 'M3 7l9-4 9 4-9 4zM3 7v10l9 4 9-4V7M12 11v10';
const chooseLink =
  'inline-flex h-11 items-center justify-center rounded-lg bg-primary px-5 font-bold text-primary-foreground hover:bg-primary/90';

export type CheckoutPackageFallbackProps = {
  /** Any state of `useCheckoutPackage` except `ready`. */
  state: Exclude<CheckoutPackage, { state: 'ready' }>;
};

/** What a checkout page shows while its package is loading, failed to load, or is not usable. */
export function CheckoutPackageFallback({ state }: CheckoutPackageFallbackProps) {
  const buyHref = useBuyPointsHref();
  const choose = (
    <Link to={buyHref} className={chooseLink}>
      اختيار باقة
    </Link>
  );

  return (
    <div className="mx-auto w-full max-w-[640px] px-4 pt-10 pb-16">
      {state.state === 'loading' && (
        <div aria-busy="true" aria-label="نجهّز طلبك…" className="flex flex-col gap-4">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-[260px] rounded-2xl" />
        </div>
      )}
      {state.state === 'error' && (
        <ErrorState
          title="تعذّر تحميل الباقة"
          error={state.error}
          onRetry={state.retry}
          isRetrying={state.isRetrying}
        />
      )}
      {state.state === 'missing' && (
        <EmptyState
          icon={<WalletIcon d={BOX} className="size-6.5" />}
          title="لم تختر باقة بعد"
          description="اختر الباقة التي تناسبك لنكمل عملية الدفع."
          action={choose}
        />
      )}
      {state.state === 'unavailable' && (
        <EmptyState
          icon={<WalletIcon d={BOX} className="size-6.5" />}
          title="هذه الباقة لم تعد متاحة"
          description="حدّثنا قائمة الباقات، اختر باقة أخرى. لم يُخصم أي مبلغ."
          action={choose}
        />
      )}
    </div>
  );
}
