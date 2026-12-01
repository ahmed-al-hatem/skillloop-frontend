import { cn } from '@/shared/lib/cn';
import type { BookingCounts } from '../api/bookings.queries';
import { BOOKING_STATUS, STATUS_FILTERS } from '../lib/bookingLabels';
import type { BookingStatus } from '../schemas/booking.schema';

export type BookingStatusFilterProps = {
  value: BookingStatus | null;
  onChange: (value: BookingStatus | null) => void;
  counts: BookingCounts;
};

/** Status chips with counts («الكل» + 8 statuses). Scrolls sideways on small screens. */
export function BookingStatusFilter({ value, onChange, counts }: BookingStatusFilterProps) {
  const chips: { key: BookingStatus | null; label: string; count: number | undefined }[] = [
    { key: null, label: 'الكل', count: counts.total },
    ...STATUS_FILTERS.map((s) => ({ key: s, label: BOOKING_STATUS[s].label, count: counts[s] })),
  ];

  return (
    <div role="group" aria-label="تصفية حسب الحالة" className="flex gap-2 overflow-x-auto pb-0.5">
      {chips.map((chip) => {
        const on = chip.key === value;
        return (
          <button
            key={chip.key ?? 'all'}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(chip.key)}
            className={cn(
              'inline-flex h-[34px] flex-none items-center gap-1.5 rounded-lg border px-3 text-sm font-semibold',
              on
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-input text-foreground hover:bg-muted',
            )}
          >
            {chip.label}
            {chip.count !== undefined && (
              <span
                dir="ltr"
                className={cn('font-latin text-xs', on ? 'opacity-85' : 'opacity-60')}
              >
                {chip.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
