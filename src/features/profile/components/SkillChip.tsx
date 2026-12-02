import { Tooltip } from '@/shared/components/ui/Tooltip';
import { cn } from '@/shared/lib/cn';
import { skillName } from '../lib/skills';
import type { Skill } from '../schemas/profile.schema';
import { ProfileIcon } from './ProfileIcon';

const CLOSE = 'M6 6l12 12M18 6 6 18';

export type SkillChipProps = {
  skill: Skill;
  /** Shows the «×» button. */
  onDelete?: () => void;
};

/**
 * One skill (design `ProfileComponents`, «شريحة المهارة»): 36px chip. An «أخرى» skill has a
 * dashed border and a «مقترح» tag, since the admins review it as a suggested category.
 */
export function SkillChip({ skill, onDelete }: SkillChipProps) {
  const name = skillName(skill);
  const other = Boolean(skill.customName);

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
          aria-label={`حذف مهارة ${name}`}
          // `after:` widens the touch target to 40px without changing how the chip looks.
          className="relative flex size-7 items-center justify-center rounded-full text-muted-foreground after:absolute after:-inset-1.5 hover:bg-danger-muted hover:text-danger focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <ProfileIcon d={CLOSE} className="size-3.5" />
        </button>
      )}
    </span>
  );
}
