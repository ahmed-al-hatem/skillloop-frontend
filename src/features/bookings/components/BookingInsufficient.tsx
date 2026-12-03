import { Link, useLocation } from 'react-router';
import { useBuyPointsHref } from '@/features/wallet';
import pointsIconUrl from '@/shared/assets/brand/points.svg';
import { ROUTES } from '@/shared/constants/routes';
import { cn } from '@/shared/lib/cn';
import { formatPoints } from '@/shared/lib/format';
import { primaryActionClass, secondaryActionClass } from '../lib/bookingUi';
import { BookingIcon } from './BookingIcon';

export type BookingInsufficientProps = {
  pricePoints: number;
  pointsAvailable: number;
  pointsHeld: number;
  /** From `INSUFFICIENT_POINTS.details.pointsNeeded`, else price − available (display only). */
  pointsNeeded: number;
  onBack: () => void;
};

/** A points number in Latin digits, kept left-to-right inside the Arabic sentence. */
const num = (value: number, className?: string) => (
  <bdi className={cn('font-latin tabular-nums', className)}>{formatPoints(value)}</bdi>
);

/**
 * Screen C: not enough available points. Shows the gap and the two ways to get points.
 * Buying opens the buy-points modal over this page.
 */
export function BookingInsufficient({
  pricePoints,
  pointsAvailable,
  pointsHeld,
  pointsNeeded,
  onBack,
}: BookingInsufficientProps) {
  // The buy modal opens over this page; after paying the member comes back to this booking.
  const { pathname, search } = useLocation();
  const buyHref = useBuyPointsHref({ need: pointsNeeded, returnTo: `${pathname}${search}` });
  return (
    <>
      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto overscroll-contain px-4 py-5 sm:gap-6 sm:px-6 sm:pt-6">
        <section
          role="alert"
          aria-labelledby="booking-short-title"
          className="flex flex-col gap-4 rounded-[22px] bg-warning-muted p-4 sm:gap-[18px] sm:p-[22px]"
        >
          <div className="flex items-center gap-3 sm:gap-4">
            <span className="relative flex size-14 shrink-0 items-center justify-center sm:size-[72px]">
              <img src={pointsIconUrl} alt="" className="size-12 -rotate-10 sm:size-[60px]" />
              <span className="absolute -start-0.5 bottom-0 flex size-[26px] items-center justify-center rounded-full border-3 border-warning-muted bg-warning text-warning-foreground">
                <BookingIcon name="minus" strokeWidth={3.5} className="size-3" />
              </span>
            </span>
            <div className="flex flex-col gap-0.5">
              <h3 id="booking-short-title" className="text-[17px] font-extrabold sm:text-xl">
                رصيدك لا يكفي لهذا الحجز
              </h3>
              <p className="text-sm leading-relaxed sm:text-[15px]">
                تنقصك {num(pointsNeeded, 'text-xl font-extrabold text-warning sm:text-[22px]')} نقطة
                لإتمام الحجز.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <progress
              value={pointsAvailable}
              max={pricePoints}
              aria-label={`رصيدك ${formatPoints(pointsAvailable)} من ${formatPoints(pricePoints)} نقطة`}
              className={cn(
                'h-3.5 w-full appearance-none overflow-hidden rounded-full',
                'bg-[repeating-linear-gradient(-45deg,color-mix(in_oklab,var(--warning)_28%,var(--surface))_0_6px,var(--surface)_6px_12px)]',
                '[&::-webkit-progress-bar]:bg-transparent',
                '[&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-primary',
                '[&::-moz-progress-bar]:rounded-full [&::-moz-progress-bar]:bg-primary',
              )}
            />
            <dl className="flex justify-between gap-2 text-xs sm:text-[13px]">
              <div className="flex items-center gap-1.5">
                <span aria-hidden="true" className="size-2.5 rounded-[3px] bg-primary" />
                <dt className="text-muted-foreground">رصيدك المتاح</dt>
                <dd className="font-extrabold">{num(pointsAvailable)}</dd>
              </div>
              <div className="flex items-center gap-1.5">
                <span aria-hidden="true" className="size-2.5 rounded-[3px] bg-warning/40" />
                <dt className="text-warning">الناقص</dt>
                <dd className="font-extrabold text-warning">{num(pointsNeeded)}</dd>
              </div>
              <div className="flex items-center gap-1.5">
                <dt className="text-muted-foreground">سعر الخدمة</dt>
                <dd className="font-extrabold">{num(pricePoints)}</dd>
              </div>
            </dl>
          </div>
          {pointsHeld > 0 && (
            <p className="text-xs text-muted-foreground">
              لديك أيضاً {num(pointsHeld)} نقطة محجوزة في حجوزات مفتوحة، ولا يمكن استخدامها الآن.
            </p>
          )}
        </section>

        <section aria-labelledby="booking-ways-title" className="flex flex-col gap-3">
          <h3 id="booking-ways-title" className="text-[15px] font-bold">
            كيف تحصل على النقاط؟
          </h3>
          <div className="grid gap-3 min-[480px]:grid-cols-2">
            <Link
              to={buyHref}
              className="relative flex flex-col gap-2 rounded-[18px] bg-accent p-4 text-foreground ring-2 ring-primary transition-colors ring-inset hover:bg-accent/70 focus-visible:ring-4 focus-visible:outline-none"
            >
              <span className="absolute end-3.5 top-3.5 inline-flex h-[22px] items-center rounded-full bg-secondary px-2 text-[11px] font-extrabold text-secondary-foreground">
                الأسرع
              </span>
              <span className="flex size-10 items-center justify-center rounded-xl bg-surface">
                <img src={pointsIconUrl} alt="" className="size-6" />
              </span>
              <b className="text-[15px]">اشترِ باقة نقاط</b>
              <span className="text-xs leading-[1.8] text-muted-foreground">
                اختر باقة تغطي النقص، ثم ارجع وأكمل الحجز. ملاحظتك محفوظة.
              </span>
            </Link>
            <Link
              to={ROUTES.newService}
              className="flex flex-col gap-2 rounded-[18px] border border-border p-4 text-foreground transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-primary/40 focus-visible:outline-none"
            >
              <span className="flex size-10 items-center justify-center rounded-xl bg-success-muted text-success">
                <BookingIcon name="plus" strokeWidth={2} />
              </span>
              <b className="text-[15px]">قدّم خدمة واكسب</b>
              <span className="text-xs leading-[1.8] text-muted-foreground">
                أضف مهارة تقدّمها لغيرك، وتحصل على نقاط هدية مع أول خدمة.
              </span>
            </Link>
          </div>
        </section>
      </div>

      <footer className="flex shrink-0 flex-col-reverse gap-2 border-t border-border-subtle bg-surface px-4 pt-3 pb-5 sm:flex-row sm:gap-3 sm:px-6 sm:py-4">
        <button type="button" onClick={onBack} className={secondaryActionClass}>
          رجوع
        </button>
        <Link to={buyHref} className={cn(primaryActionClass, 'sm:flex-1')}>
          <img src={pointsIconUrl} alt="" className="size-[22px]" />
          اشترِ نقاطاً
        </Link>
      </footer>
    </>
  );
}
