import { cn } from '@/shared/lib/cn';
import type { DuoIconShape } from '../lib/statusIcons';

export type DuoIconProps = {
  icon: DuoIconShape;
  className?: string;
  strokeWidth?: number;
};

/** Decorative two-tone line icon (`aria-hidden`): a lime or tinted shape under a stroke. */
export function DuoIcon({ icon, className, strokeWidth = 2 }: DuoIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn('size-4 shrink-0', className)}
    >
      {icon.accent && (
        <path
          d={icon.accent}
          className={icon.lime ? 'fill-brand-lime' : 'fill-current opacity-20'}
        />
      )}
      <path
        d={icon.path}
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
