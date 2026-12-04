import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';
import { LABEL_ICONS, type LabelIconName } from '@/shared/lib/labelIcons';

/**
 * The three kinds of label (design board «الوسوم في الموقع»):
 * `status` where something stands (light purple), `action` something waiting for the member's own
 * step or a highlight (lime, used sparingly), `info` a fixed description such as a dispute reason
 * (white with a soft purple border).
 */
const variants = {
  status: 'bg-accent text-primary',
  action: 'bg-secondary text-secondary-foreground',
  info: 'border border-primary/25 bg-surface text-soft-foreground',
} as const;

export type StatusBadgeVariant = keyof typeof variants;

export type StatusBadgeProps = {
  /** Defaults to `status`. */
  variant?: StatusBadgeVariant;
  /** Two-tone icon before the text: it tells the statuses apart. */
  icon?: LabelIconName;
  /** The status name. Always required: the colour alone never carries the meaning. */
  children: ReactNode;
  className?: string;
};

/**
 * Label pill for enums (booking, dispute, payment, member, service…). Each feature maps its enum
 * values to a label + icon (+ `variant` when not a plain status) in its own constants.
 */
export function StatusBadge({ variant = 'status', icon, children, className }: StatusBadgeProps) {
  const shape = icon && LABEL_ICONS[icon];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full py-1 text-xs font-bold whitespace-nowrap',
        shape ? 'ps-2.5 pe-3' : 'px-3',
        variants[variant],
        className,
      )}
    >
      {shape && (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-4 shrink-0">
          <path
            d={shape.accent}
            className={cn(
              variant === 'action'
                ? 'fill-primary-foreground opacity-75'
                : shape.lime
                  ? 'fill-brand-lime'
                  : 'fill-current opacity-20',
            )}
          />
          <path
            d={shape.path}
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
      {children}
    </span>
  );
}
