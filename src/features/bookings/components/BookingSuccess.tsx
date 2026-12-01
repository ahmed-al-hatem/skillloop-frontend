import type { ReactNode } from 'react';
import { Link } from 'react-router';
import pointsIconUrl from '@/shared/assets/brand/points.svg';
import { Avatar } from '@/shared/components/ui/Avatar';
import { PointsAmount } from '@/shared/components/ui/PointsAmount';
import { ROUTES } from '@/shared/constants/routes';
import { cn } from '@/shared/lib/cn';
import { formatFullDateTime } from '@/shared/lib/format';
import { BOOKING_STATUS } from '../lib/bookingLabels';
import { PROVIDER_ANSWER_HOURS } from '../lib/bookingRules';
import { bandIconButtonClass, primaryActionClass, secondaryActionClass } from '../lib/bookingUi';
import type { BookingDetails } from '../schemas/booking.schema';
import { BookingIcon } from './BookingIcon';

export type BookingSuccessProps = {
  /** The `201` body of `POST /bookings`. Everything shown comes from it. */
  booking: BookingDetails;
  titleId: string;
  decoration?: ReactNode;
  onClose: () => void;
};

/**
 * Screen E. The request was created, not confirmed: it waits for the provider (PENDING), so the
 * badge shows the real status from the response and the copy never says "confirmed".
 */
export function BookingSuccess({ booking, titleId, decoration, onClose }: BookingSuccessProps) {
  const provider = booking.otherParty;
  const status = BOOKING_STATUS[booking.status];
  const pending = booking.status === 'PENDING';

  const nextSteps = [
    {
      icon: 'clock' as const,
      title: 'المقدّم يرد',
      text: `خلال ${PROVIDER_ANSWER_HOURS} ساعة، وإلا يُلغى الطلب وتعود نقاطك.`,
    },
    {
      icon: 'whatsapp' as const,
      title: 'تتفقان على واتساب',
      text: 'يظهر رقم المقدّم بعد القبول لتحديد الموعد.',
    },
    { icon: null, title: 'تؤكد الإتمام', text: 'عندها فقط تنتقل النقاط إلى المقدّم.' },
  ];

  return (
    <>
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain">
        <header className="relative flex shrink-0 flex-col items-center gap-2 overflow-hidden bg-accent px-4 pt-3 pb-14 text-center sm:gap-3 sm:px-6 sm:pt-5 sm:pb-16 light:bg-band">
          {decoration && (
            <span className="pointer-events-none absolute -end-2.5 -bottom-10 size-40 -rotate-12 opacity-12 [&>*]:size-full">
              {decoration}
            </span>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className={cn(bandIconButtonClass, 'self-end')}
          >
            <BookingIcon name="close" strokeWidth={2} />
          </button>
          <span className="relative flex size-[76px] shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground ring-8 ring-secondary/35 sm:size-[92px] sm:ring-10">
            <BookingIcon name="check" strokeWidth={2.4} className="size-9 sm:size-11" />
          </span>
          <h2
            id={titleId}
            tabIndex={-1}
            className="relative mt-2.5 text-[23px] font-extrabold outline-none sm:text-[28px]"
          >
            تم إرسال طلب الحجز
          </h2>
          <p className="relative max-w-[420px] text-sm leading-[1.9] text-foreground/85 sm:text-base">
            طلبك الآن عند <b>{provider.fullName}</b>. سيصلك بريد عندما{' '}
            {pending ? 'يردّ على' : 'يتغيّر'} الطلب.
          </p>
        </header>

        <div className="flex flex-col gap-5 px-4 pb-5 sm:gap-[22px] sm:px-6">
          <section
            aria-label="ملخص الحجز"
            className="relative -mt-10 rounded-[20px] border border-border-subtle bg-surface shadow-card"
          >
            <div className="flex flex-wrap items-center gap-3 p-4 sm:px-5">
              <Avatar
                name={provider.fullName}
                src={provider.photoUrl}
                decorative
                className="size-12 rounded-[14px] text-lg"
              />
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="font-bold sm:text-base">{booking.serviceTitle}</span>
                <span className="text-[13px] text-muted-foreground">مع {provider.fullName}</span>
              </div>
              <span
                className={cn(
                  'inline-flex h-[30px] items-center gap-1.5 rounded-full px-3 text-[13px] font-bold whitespace-nowrap',
                  pending ? 'bg-warning-muted text-warning' : 'bg-info-muted text-info',
                )}
              >
                <span aria-hidden="true" className="size-2 rounded-full bg-current" />
                {status.label}
              </span>
            </div>

            <div
              aria-hidden="true"
              className="relative mx-4 border-t-2 border-dashed border-border"
            >
              <span className="absolute -start-[29px] -top-3 size-[22px] rounded-full bg-surface" />
              <span className="absolute -end-[29px] -top-3 size-[22px] rounded-full bg-surface" />
            </div>

            <dl className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-3 sm:px-5">
              <div className="flex flex-col gap-1">
                <dt className="text-xs text-muted-foreground">النقاط المحجوزة</dt>
                <dd className="text-lg font-extrabold">
                  <PointsAmount value={booking.pricePoints} size="sm" className="[&>img]:size-5" />
                </dd>
              </div>
              {booking.expiresAt && (
                <div className="flex flex-col gap-1">
                  <dt className="text-xs text-muted-foreground">ينتظر الرد حتى</dt>
                  <dd className="text-sm font-bold">{formatFullDateTime(booking.expiresAt)}</dd>
                </div>
              )}
              <div className="col-span-2 flex flex-col gap-1 sm:col-span-1">
                <dt className="text-xs text-muted-foreground">تاريخ الطلب</dt>
                <dd className="text-sm font-bold">{formatFullDateTime(booking.createdAt)}</dd>
              </div>
            </dl>
          </section>

          <section aria-labelledby="booking-next-title" className="flex flex-col gap-3.5">
            <h3 id="booking-next-title" className="text-[15px] font-bold sm:text-base">
              ماذا يحدث بعد ذلك؟
            </h3>
            <ol className="grid gap-2.5 sm:grid-cols-3">
              {nextSteps.map((step, index) => {
                const current = index === 0 && pending;
                return (
                  <li
                    key={step.title}
                    aria-current={current ? 'step' : undefined}
                    className={cn(
                      'relative flex gap-3 rounded-[18px] p-3.5 sm:flex-col sm:gap-2.5',
                      current ? 'bg-accent ring-2 ring-primary ring-inset' : 'bg-muted',
                    )}
                  >
                    <span
                      className={cn(
                        'flex size-9 shrink-0 items-center justify-center rounded-xl',
                        current ? 'bg-primary text-primary-foreground' : 'bg-surface text-success',
                      )}
                    >
                      {step.icon ? (
                        <BookingIcon name={step.icon} className="size-[18px]" />
                      ) : (
                        <img src={pointsIconUrl} alt="" className="size-5" />
                      )}
                    </span>
                    <span className="flex flex-col gap-1">
                      <b className="text-sm">{step.title}</b>
                      <span className="text-xs leading-[1.8] text-muted-foreground">
                        {step.text}
                      </span>
                    </span>
                    {current && (
                      <span className="absolute end-3 top-3 text-[11px] font-bold text-primary">
                        الآن
                      </span>
                    )}
                  </li>
                );
              })}
            </ol>
          </section>
        </div>
      </div>

      <footer className="flex shrink-0 flex-col-reverse gap-2 border-t border-border-subtle bg-surface px-4 pt-3 pb-5 sm:flex-row sm:gap-3 sm:px-6 sm:py-4">
        <button type="button" onClick={onClose} className={secondaryActionClass}>
          متابعة التصفح
        </button>
        <Link to={ROUTES.profileTab('bookings')} className={cn(primaryActionClass, 'sm:flex-1')}>
          عرض حجوزاتي
          <BookingIcon name="arrowNext" strokeWidth={2.2} className="size-[18px]" />
        </Link>
      </footer>
    </>
  );
}
