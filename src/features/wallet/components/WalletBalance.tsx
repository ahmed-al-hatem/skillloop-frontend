import { lazy, Suspense } from 'react';
import { Link } from 'react-router';
import { ErrorState } from '@/shared/components/ErrorState';
import { PointsAmount } from '@/shared/components/ui/PointsAmount';
import { Skeleton } from '@/shared/components/ui/Skeleton';
import { ROUTES } from '@/shared/constants/routes';
import { cn } from '@/shared/lib/cn';
import { formatPoints } from '@/shared/lib/format';
import { useWallet } from '../api/wallet.queries';
import { WALLET_ICONS } from '../lib/transactionTypes';
import { WALLET_DUO } from '../lib/walletDuoIcons';
import { Coin3D } from './Coin3D';
import { WalletDuoIconSvg } from './WalletDuoIconSvg';
import { WalletIcon } from './WalletIcon';

export type WalletBalanceProps = {
  /** Where «شراء نقاط» goes (`useBuyPointsHref`). */
  buyHref: string;
};

const JOURNEY = [
  { label: 'متاحة في رصيدك', dot: 'bg-brand-lime text-brand-charcoal' },
  { label: 'محجوزة عند الطلب', dot: 'bg-primary text-primary-foreground' },
  { label: 'مستهلكة عند الإتمام', dot: 'bg-foreground text-background' },
] as const;

// Own chunk: `motion` loads after the page, the still coin shows meanwhile.
const InteractiveCoin = lazy(() =>
  import('./InteractiveCoin').then((module) => ({ default: module.InteractiveCoin })),
);

// Smaller on phones, beside the balance (the card's text keeps to the start side).
const coinSize =
  '[--coin-depth:10px] [--coin-size:64px] sm:[--coin-depth:14px] sm:[--coin-size:96px]';

const lightLink =
  'inline-flex h-12 items-center justify-center gap-2 rounded-[14px] px-5 font-bold focus-visible:ring-3 focus-visible:ring-primary-foreground/60 focus-visible:outline-none';

/** Available / held (`GET /wallet`, backend numbers only), buying points, and how points move. */
export function WalletBalance({ buyHref }: WalletBalanceProps) {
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
      <div aria-busy={wallet.isPending} className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        <div className="relative flex flex-col gap-5 overflow-hidden rounded-[28px] bg-primary p-6 text-primary-foreground shadow-service-hover sm:p-8">
          <span
            aria-hidden="true"
            className="absolute -end-20 -bottom-28 size-64 animate-bubble-b rounded-full bg-primary-foreground/8"
          />
          <span
            aria-hidden="true"
            className="absolute end-32 -top-12 size-28 animate-bubble-a rounded-full bg-brand-lime/25"
          />
          <div className="absolute end-5 top-6 z-10 sm:end-8 sm:top-8">
            <Suspense
              fallback={
                <div className="perspective-[500px]">
                  <div className="[transform:rotateZ(-12deg)_rotateX(12deg)] transform-3d">
                    <Coin3D className={coinSize} />
                  </div>
                </div>
              }
            >
              <InteractiveCoin coinClassName={coinSize} />
            </Suspense>
          </div>
          <div className="relative flex flex-col gap-1">
            <span className="text-sm font-semibold text-primary-foreground/85">رصيدك المتاح</span>
            {wallet.data ? (
              <span className="flex items-baseline gap-2.5">
                <bdi
                  dir="ltr"
                  className="font-latin text-5xl leading-tight font-extrabold tabular-nums"
                >
                  {formatPoints(wallet.data.pointsAvailable)}
                </bdi>
                <span className="text-lg text-primary-foreground/85">نقطة</span>
              </span>
            ) : (
              <div className="flex h-[60px] items-center">
                <Skeleton className="h-10 w-36 bg-primary-foreground/25" />
              </div>
            )}
            <span className="text-sm text-primary-foreground/85">
              تجمع النقاط المكتسبة والمشتراة.
            </span>
          </div>
          <div className="relative flex flex-wrap gap-2.5">
            <Link
              to={buyHref}
              className={cn(
                lightLink,
                'bg-brand-lime text-brand-charcoal shadow-lift hover:bg-brand-lime/90',
              )}
            >
              <WalletIcon d={WALLET_ICONS.plus} className="size-4.5" />
              شراء نقاط
            </Link>
            <Link
              to={ROUTES.skills}
              className={cn(
                lightLink,
                'border-[1.5px] border-primary-foreground/40 hover:bg-primary-foreground/10',
              )}
            >
              استكشف المهارات
            </Link>
          </div>
        </div>

        <div className="flex flex-col justify-center gap-3 rounded-[28px] border border-primary/12 bg-surface p-6 shadow-service">
          <span className="flex items-center gap-3.5">
            <span className="flex size-14 items-center justify-center rounded-[18px] bg-accent text-primary">
              <WalletDuoIconSvg icon={WALLET_DUO.hold} className="size-7" />
            </span>
            <span className="text-sm font-semibold text-soft-foreground">
              محجوزة لحجوزات قيد المتابعة
            </span>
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
          <span className="text-[13px] text-muted-foreground">
            تُخصم عند الإتمام، وتعود إلى المتاح عند الرفض أو الإلغاء.
          </span>
        </div>
      </div>

      {/*
        Laid out by its own width (container queries), not the screen's: narrow, a vertical list;
        wide enough, the steps in one line under the heading and the note.
      */}
      <section aria-labelledby="points-journey" className="@container rounded-3xl bg-band">
        <div className="grid gap-x-6 gap-y-3 px-5 py-4 sm:px-6.5 @4xl:grid-cols-[auto_1fr] @4xl:items-center">
          <h3 id="points-journey" className="font-extrabold @4xl:row-start-1">
            رحلة نقاطك في كل حجز
          </h3>
          <ol className="flex flex-col items-start gap-2.5 @4xl:col-span-2 @4xl:flex-row @4xl:items-center">
            {JOURNEY.map((step, i) => (
              <li key={step.label} className="contents">
                {i > 0 && (
                  <span
                    aria-hidden="true"
                    className="hidden min-w-6 flex-1 border-t-2 border-dashed border-primary/40 @4xl:block"
                  />
                )}
                <span className="inline-flex items-center gap-2.5 rounded-full bg-surface py-1.5 ps-1.5 pe-4 whitespace-nowrap">
                  <span
                    className={cn(
                      'flex size-7 shrink-0 items-center justify-center rounded-full font-latin text-[13px] font-extrabold',
                      step.dot,
                    )}
                  >
                    {i + 1}
                  </span>
                  <span className="text-sm font-bold">{step.label}</span>
                </span>
              </li>
            ))}
          </ol>
          <p className="text-[13px] text-soft-foreground @4xl:row-start-1 @4xl:justify-self-end">
            تعود إلى المتاح عند الرفض أو الإلغاء.
          </p>
        </div>
      </section>
    </>
  );
}
