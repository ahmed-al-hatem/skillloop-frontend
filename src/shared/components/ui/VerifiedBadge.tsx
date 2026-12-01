import { cn } from '@/shared/lib/cn';
import { Tooltip } from './Tooltip';

/** Tooltip text, verbatim from SRS 5.8.5. */
const DESCRIPTION = 'شارة التوثيق: فريق المنصة راجع حساب هذا العضو وأعماله';

export type VerifiedBadgeProps = {
  className?: string;
};

/**
 * Check mark next to a verified member's name (`hasVerifiedBadge`, SRS 5.8). Not the same as a
 * verified email. Read as «حساب موثّق», with the SRS explanation in a tooltip (hover or focus).
 */
export function VerifiedBadge({ className }: VerifiedBadgeProps) {
  return (
    <Tooltip content={DESCRIPTION}>
      <span
        role="img"
        aria-label="حساب موثّق"
        tabIndex={0}
        className={cn('inline-flex shrink-0 rounded-full', className)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 text-primary">
          <path
            fill="currentColor"
            d="M12 1.5 14.6 3.3 17.7 3.2 18.7 6.2 21.2 8 20.3 11 21.2 14 18.7 15.8 17.7 18.8 14.6 18.7 12 20.5 9.4 18.7 6.3 18.8 5.3 15.8 2.8 14 3.7 11 2.8 8 5.3 6.2 6.3 3.2 9.4 3.3Z"
          />
          <path
            d="m8 11 2.8 2.8L16.2 8.4"
            fill="none"
            className="stroke-primary-foreground"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    </Tooltip>
  );
}
