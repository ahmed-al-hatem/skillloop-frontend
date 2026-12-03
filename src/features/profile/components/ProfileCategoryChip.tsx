import { Tooltip } from '@/shared/components/ui/Tooltip';
import { cn } from '@/shared/lib/cn';
import { profileCategoryName } from '../lib/profileCategories';
import type { ProfileCategory } from '../schemas/profile.schema';
import { ProfileIcon } from './ProfileIcon';

const CLOSE = 'M6 6l12 12M18 6 6 18';

export type ProfileCategoryChipProps = {
  item: ProfileCategory;
  /** Shows the «×» button. */
  onDelete?: () => void;
  /**
   * Visitors' view (public profile): an «أخرى» skill looks like any other, without the «مقترح»
   * tag, since the admins' review of it concerns the owner only.
   */
  plain?: boolean;
};

/**
 * One skill (design `ProfileComponents`, «شريحة المهارة»): 36px chip. On the owner's profile an
 * «أخرى» skill has a dashed border and a «مقترح» tag, since the admins review it as a suggested
 * category.
 */
export function ProfileCategoryChip({ item, onDelete, plain = false }: ProfileCategoryChipProps) {
  const name = profileCategoryName(item);
  const other = !plain && Boolean(item.customName);

  return (
    <span
      className={cn(
        'inline-flex h-9 items-center gap-1.5 rounded-full border bg-surface-raised ps-3.5 text-sm',
        other ? 'border-dashed border-muted-foreground/50' : 'border-border',
        onDelete ? 'pe-1' : 'pe-3.5',
      )}
    >
      {name}
      {other && (
        <Tooltip content="اسم خاص: تراجعه الإدارة كتصنيف مقترح">
          <span
            tabIndex={0}
            className="rounded-full bg-muted px-1.5 text-[11px] text-muted-foreground"
          >
            مقترح
          </span>
        </Tooltip>
      )}
      {onDelete && (
        <button
          type="button"
          onClick={onDelete}
          aria-label={`حذف تصنيف ${name}`}
          // `after:` widens the touch target to 40px without changing how the chip looks.
          className="relative flex size-7 items-center justify-center rounded-full text-muted-foreground after:absolute after:-inset-1.5 hover:bg-danger-muted hover:text-danger focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <ProfileIcon d={CLOSE} className="size-3.5" />
        </button>
      )}
    </span>
  );
}
