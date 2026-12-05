import { CategoryGlyph } from '@/features/categories';
import { cn } from '@/shared/lib/cn';

export type CategoryChipProps = {
  label: string;
  /** `Category.icon`, or `ALL_CATEGORIES_GLYPH` for the "all" chip. */
  icon: string | null;
  selected: boolean;
  onSelect: () => void;
};

/** One category filter button (Figma: 44px, radius 14, 18px text, 24px icon). */
export function CategoryChip({ label, icon, selected, onSelect }: CategoryChipProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={cn(
        'inline-flex h-11 shrink-0 snap-start items-center justify-center gap-2.5 rounded-[14px] px-3 text-sm whitespace-nowrap sm:text-base',
        'transition-[background-color,color,box-shadow] duration-micro',
        'focus-visible:ring-3 focus-visible:ring-primary/40 focus-visible:outline-none',
        selected
          ? 'bg-primary font-bold text-primary-foreground shadow-service'
          : 'bg-band text-foreground hover:bg-accent hover:text-accent-foreground',
      )}
    >
      {/* Icon first: in RTL it sits at the right of the label. */}
      <CategoryGlyph icon={icon} />
      {label}
    </button>
  );
}
