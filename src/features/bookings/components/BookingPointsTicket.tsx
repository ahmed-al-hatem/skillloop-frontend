import { PointsAmount } from '@/shared/components/ui/PointsAmount';
import { cn } from '@/shared/lib/cn';
import { formatPoints } from '@/shared/lib/format';
import { hoursText } from '../lib/bookingLabels';
import { BookingIcon } from './BookingIcon';

export type BookingPointsTicketProps = {
  pricePoints: number;
  /** `GET /wallet` → `pointsAvailable`. */
  pointsAvailable: number;
  /** Hours the provider has to answer (SRS BOOK-04: 48). */
  answerHours: number;
  className?: string;
};

/**
 * Price and balance as a ticket, with how the hold works underneath.
 * Shows the two numbers the server sent; never a computed "balance after booking".
 */
export function BookingPointsTicket({
  pricePoints,
  pointsAvailable,
  answerHours,
  className,
}: BookingPointsTicketProps) {
  return (
    <section aria-label="ملخص النقاط" className={cn('relative rounded-[20px] bg-muted', className)}>
      <dl className="flex flex-col gap-3.5 px-4 py-4 sm:px-5">
        <div className="flex items-center justify-between gap-3">
          <dt className="font-semibold">سعر الخدمة</dt>
          <dd className="text-2xl font-extrabold sm:text-[26px]">
            <PointsAmount value={pricePoints} size="md" className="[&>img]:size-7" />
          </dd>
        </div>
        <div className="flex items-center justify-between gap-3 text-sm">
          <dt className="text-muted-foreground">رصيدك المتاح</dt>
          <dd className="inline-flex h-7 items-center gap-1 rounded-full bg-surface px-2.5 font-bold">
            <bdi className="font-latin tabular-nums">{formatPoints(pointsAvailable)}</bdi> نقطة
          </dd>
        </div>
      </dl>

      {/* Ticket perforation: a dashed line with two notches cut in the dialog's color. */}
      <div aria-hidden="true" className="relative mx-4 border-t-2 border-dashed border-input">
        <span className="absolute -start-7 -top-3 size-[22px] rounded-full bg-surface" />
        <span className="absolute -end-7 -top-3 size-[22px] rounded-full bg-surface" />
      </div>

      <p className="flex items-start gap-3 px-4 pt-4 pb-[18px] text-[13px] leading-[1.9] sm:px-5">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-success-muted text-success">
          <BookingIcon name="shield" className="size-[18px]" />
        </span>
        <span>
          عند التأكيد تُحجز <b className="font-latin tabular-nums">{formatPoints(pricePoints)}</b>{' '}
          نقطة من رصيدك ولا تصل إلى المقدّم إلا بعد أن تؤكد إتمام الخدمة. إن رفض المقدّم أو لم يرد
          خلال <b>{hoursText(answerHours, { afterPreposition: true })}</b> تعود النقاط إليك كاملة.
        </span>
      </p>
    </section>
  );
}
