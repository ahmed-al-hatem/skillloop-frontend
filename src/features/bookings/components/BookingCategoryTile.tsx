import { CategoryGlyph } from '@/features/categories';
import { cn } from '@/shared/lib/cn';
import { useServiceCategoryIcon } from '../api/bookings.queries';

/** Soft background per category icon key (`Category.icon`); unknown keys use `muted`. */
const TINTS: Record<string, string> = {
  design: 'bg-accent',
  languages: 'bg-success-muted',
  music: 'bg-warning-muted',
  business: 'bg-info-muted',
  programming: 'bg-band',
  cooking: 'bg-danger-muted',
  'digital-marketing': 'bg-info-muted',
  'voice-over': 'bg-accent',
  'ai-services': 'bg-band',
};

const sizes = {
  xs: { tile: 'size-9 rounded-xl', glyph: 'size-[22px]' },
  sm: { tile: 'size-12 rounded-2xl', glyph: 'size-7' },
  md: { tile: 'size-14 rounded-2xl', glyph: 'size-8' },
  lg: { tile: 'size-[72px] rounded-[22px]', glyph: 'size-10' },
} as const;

export type BookingCategoryTileProps = {
  serviceId: string;
  size?: keyof typeof sizes;
};

/** The booked service's category icon on a tinted tile. Generic icon while loading or on error. */
export function BookingCategoryTile({ serviceId, size = 'md' }: BookingCategoryTileProps) {
  const icon = useServiceCategoryIcon(serviceId).data ?? null;
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex shrink-0 items-center justify-center',
        sizes[size].tile,
        (icon && TINTS[icon]) ?? 'bg-muted',
      )}
    >
      <CategoryGlyph icon={icon} className={sizes[size].glyph} />
    </span>
  );
}
