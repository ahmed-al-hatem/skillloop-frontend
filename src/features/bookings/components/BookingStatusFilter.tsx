import { cn } from '@/shared/lib/cn';
import type { BookingCounts } from '../api/bookings.queries';
import { BOOKING_STATUS, STATUS_FILTERS } from '../lib/bookingLabels';
import { ALL_ICON, STATUS_ICONS, type DuoIconShape } from '../lib/statusIcons';
import type { BookingStatus } from '../schemas/booking.schema';
import { DuoIcon } from './DuoIcon';

export type BookingStatusFilterProps = {
  value: BookingStatus | null;
  onChange: (value: BookingStatus | null) => void;
  counts: BookingCounts;
};

/** Status chips with icons and counts («الكل» + 8 statuses). Scrolls sideways on small screens. */
export function BookingStatusFilter({ value, onChange, counts }: BookingStatusFilterProps) {
  const chips: {
    key: BookingStatus | null;
    label: string;
    icon: DuoIconShape;
    count: number | undefined;
  }[] = [
    { key: null, label: 'الكل', icon: ALL_ICON, count: counts.total },
    ...STATUS_FILTERS.map((s) => ({
      key: s,
      label: BOOKING_STATUS[s].label,
      icon: STATUS_ICONS[s],
      count: counts[s],
    })),
  ];

  return (
    <div
      role="group"
      aria-label="تصفية حسب الحالة"
      className="flex gap-2 overflow-x-auto p-0.5 pb-1.5"
    >
      {chips.map((chip) => {
        const on = chip.key === value;
        return (
          <button
            key={chip.key ?? 'all'}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(chip.key)}
            className={cn(
              'inline-flex h-9.5 flex-none items-center gap-2 rounded-full border px-3.5 text-sm font-semibold transition-colors duration-micro',
              on
                ? 'border-primary/35 bg-accent text-primary shadow-service'
                : 'border-primary/12 bg-surface text-foreground hover:bg-accent/60',
            )}
          >
            <DuoIcon icon={chip.icon} className="size-4.5" />
            {chip.label}
            {chip.count !== undefined && (
              <span dir="ltr" className="font-latin text-xs opacity-70">
                {chip.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
