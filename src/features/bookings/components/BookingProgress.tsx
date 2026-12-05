import { cn } from '@/shared/lib/cn';
import type { BookingStatus } from '../schemas/booking.schema';

const STEPS = ['أُرسل الطلب', 'قُبل', 'تم التسليم', 'اكتمل'] as const;

/** Index of the step in progress for the open statuses (the ones that get a featured card). */
const CURRENT: Partial<Record<BookingStatus, number>> = {
  PENDING: 1,
  ACCEPTED: 2,
  DELIVERED: 3,
};

export type BookingProgressProps = {
  status: BookingStatus;
  className?: string;
};

/** «أُرسل الطلب ← قُبل ← تم التسليم ← اكتمل»: done steps purple, the current one lime. */
export function BookingProgress({ status, className }: BookingProgressProps) {
  const current = CURRENT[status] ?? STEPS.length;
  return (
    <ol aria-label="مراحل الحجز" className={cn('grid grid-cols-4', className)}>
      {STEPS.map((label, i) => {
        const done = i < current;
        const now = i === current;
        return (
          <li
            key={label}
            aria-current={now ? 'step' : undefined}
            className="flex flex-col items-start gap-2"
          >
            <span className="flex w-full items-center">
              <span
                className={cn(
                  'size-3.5 shrink-0 rounded-full',
                  done && 'bg-primary',
                  now && 'bg-brand-lime ring-4 ring-brand-lime/35',
                  !done && !now && 'bg-border',
                )}
              />
              {i < STEPS.length - 1 && (
                <span
                  className={cn(
                    'mx-1 h-[3px] flex-1 rounded-full',
                    done ? 'bg-primary' : 'bg-border',
                  )}
                />
              )}
            </span>
            <span
              className={cn(
                'text-xs font-semibold',
                done || now ? 'text-foreground' : 'text-muted-foreground',
              )}
            >
              {label}
              {done && <span className="sr-only"> (تمّ)</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
