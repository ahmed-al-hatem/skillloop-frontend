import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';

export type SelectOptionItemProps = {
  id: string;
  label: string;
  icon?: ReactNode;
  disabled?: boolean;
  selected: boolean;
  /** Highlighted by the keyboard or the pointer (`aria-activedescendant`). */
  active: boolean;
  onActivate: () => void;
  onPick: () => void;
};

/** One `option` row of the `Select` listbox, with a check mark on the selected one. */
export function SelectOptionItem({
  id,
  label,
  icon,
  disabled,
  selected,
  active,
  onActivate,
  onPick,
}: SelectOptionItemProps) {
  return (
    <li
      id={id}
      role="option"
      aria-selected={selected}
      aria-disabled={disabled || undefined}
      onPointerMove={() => !disabled && onActivate()}
      // Keep the focus on the list, so its blur handler doesn't close it before the click.
      onPointerDown={(e) => e.preventDefault()}
      onClick={onPick}
      className={cn(
        'flex min-h-9 cursor-pointer items-center justify-between gap-2 rounded-md px-2.5 text-sm pointer-coarse:min-h-11',
        active && 'bg-accent text-accent-foreground',
        selected && 'font-semibold',
        disabled && 'cursor-not-allowed opacity-50',
      )}
    >
      <span className="flex min-w-0 items-center gap-2">
        {icon}
        <span className="truncate">{label}</span>
      </span>
      {selected && (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.2}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="size-4 shrink-0 text-foreground light:text-primary"
        >
          <path d="m5 12 5 5 9-10" />
        </svg>
      )}
    </li>
  );
}
