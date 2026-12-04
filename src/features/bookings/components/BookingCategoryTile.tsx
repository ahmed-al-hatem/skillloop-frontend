import { CategoryGlyph } from '@/features/categories';
import { cn } from '@/shared/lib/cn';
import { useServiceCategoryIcon } from '../api/bookings.queries';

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

/**
 * The booked service's category icon on one soft grey tile, the same for every category. Generic
 * icon while loading or on error.
 */
export function BookingCategoryTile({ serviceId, size = 'md' }: BookingCategoryTileProps) {
  const icon = useServiceCategoryIcon(serviceId).data ?? null;
  return (
    <span
      aria-hidden="true"
      className={cn('flex shrink-0 items-center justify-center bg-muted', sizes[size].tile)}
    >
      <CategoryGlyph icon={icon} className={sizes[size].glyph} />
    </span>
  );
}
