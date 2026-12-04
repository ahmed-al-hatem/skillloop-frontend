import { useEffect } from 'react';
import { ALL_CATEGORIES_GLYPH, type Category } from '@/features/categories';
import { Skeleton } from '@/shared/components/ui/Skeleton';
import { cn } from '@/shared/lib/cn';
import { useScrollOverflow } from '../hooks/useScrollOverflow';
import { CategoryChip } from './CategoryChip';
import { ScrollArrow } from './ScrollArrow';

const SKELETON_CHIPS = 7;

/** Fades the edge(s) that hide more chips, so a chip never looks cut off. RTL-aware. */
const fades = {
  none: '',
  end: 'ltr:[mask-image:linear-gradient(to_right,black_calc(100%-150px),transparent)] rtl:[mask-image:linear-gradient(to_left,black_calc(100%-150px),transparent)]',
  start:
    'ltr:[mask-image:linear-gradient(to_left,black_calc(100%-150px),transparent)] rtl:[mask-image:linear-gradient(to_right,black_calc(100%-150px),transparent)]',
  both: '[mask-image:linear-gradient(to_right,transparent,black_150px,black_calc(100%-150px),transparent)]',
} as const;

export type CategoryFilterBarProps = {
  categories: Category[] | undefined;
  isPending: boolean;
  isError: boolean;
  onRetry: () => void;
  /** `undefined` = "الكل". */
  activeCategoryId: string | undefined;
  onSelect: (categoryId: string | undefined) => void;
};

/**
 * Horizontal category filter: swipe on touch screens, arrows + fade on wider screens.
 * Scrolls snap to chip edges; the page still scrolls vertically over it.
 */
export function CategoryFilterBar({
  categories,
  isPending,
  isError,
  onRetry,
  activeCategoryId,
  onSelect,
}: CategoryFilterBarProps) {
  const { ref, overflow, scrollToward } = useScrollOverflow<HTMLDivElement>();
  const fade =
    overflow.start && overflow.end
      ? 'both'
      : overflow.end
        ? 'end'
        : overflow.start
          ? 'start'
          : 'none';

  // A preselected category (from a link) may sit off-screen: bring it into view once.
  useEffect(() => {
    const active = ref.current?.querySelector<HTMLElement>('[aria-pressed="true"]');
    active?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [ref, categories, activeCategoryId]);

  return (
    <div className="relative">
      <ScrollArrow
        side="start"
        visible={overflow.start}
        onClick={() => scrollToward('start')}
        label="عرض التصنيفات السابقة"
      />
      <div
        ref={ref}
        className={cn(
          '-mx-4 snap-x snap-proximity scroll-px-4 overflow-x-auto overscroll-x-contain px-4 py-2 sm:mx-0 sm:scroll-px-0 sm:px-0',
          '[scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
          fades[fade],
        )}
      >
        <ul aria-label="التصنيفات" aria-busy={isPending} className="flex w-max gap-3 sm:gap-4">
          <li>
            <CategoryChip
              label="الكل"
              icon={ALL_CATEGORIES_GLYPH}
              selected={!activeCategoryId}
              onSelect={() => onSelect(undefined)}
            />
          </li>
          {isPending &&
            Array.from({ length: SKELETON_CHIPS }, (_, i) => (
              <li key={i}>
                <Skeleton className="h-11 w-28 rounded-[14px]" />
              </li>
            ))}
          {categories?.map((category) => (
            <li key={category.id}>
              <CategoryChip
                label={category.nameAr}
                icon={category.icon}
                selected={category.id === activeCategoryId}
                onSelect={() => onSelect(category.id)}
              />
            </li>
          ))}
          {isError && (
            <li className="flex items-center gap-2 px-2 text-sm text-muted-foreground">
              تعذّر تحميل التصنيفات.
              <button
                type="button"
                onClick={onRetry}
                className="rounded-md font-semibold text-primary underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                إعادة المحاولة
              </button>
            </li>
          )}
        </ul>
      </div>
      <ScrollArrow
        side="end"
        visible={overflow.end}
        onClick={() => scrollToward('end')}
        label="عرض المزيد من التصنيفات"
      />
    </div>
  );
}
