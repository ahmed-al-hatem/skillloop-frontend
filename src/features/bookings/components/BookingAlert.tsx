import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';
import type { BookingErrorBanner } from '../lib/createBookingError';
import { toneClasses } from '../lib/bookingUi';
import { BookingIcon } from './BookingIcon';

export type BookingAlertProps = {
  banner: BookingErrorBanner;
  /** The banner's button (retry, log in, my bookings…), built by the caller. */
  action?: ReactNode;
};

/** A failed request explained in plain words, above the confirm button. Announced by screen readers. */
export function BookingAlert({ banner, action }: BookingAlertProps) {
  const tone = toneClasses[banner.tone];
  return (
    <div role="alert" className={cn('flex items-start gap-3 rounded-2xl p-3.5', tone.surface)}>
      <BookingIcon name={banner.icon} className={cn('mt-0.5 size-[22px]', tone.text)} />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <b className="text-[15px]">{banner.title}</b>
        <span className="text-sm leading-relaxed">{banner.message}</span>
        {action && <div className={cn('mt-1 text-sm font-bold', tone.text)}>{action}</div>}
      </div>
    </div>
  );
}
