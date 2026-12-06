import { cn } from '@/shared/lib/cn';
import starUrl from '../assets/star.svg';
import { formatRating, reviewsCount } from '../lib/serviceLabels';

export type RatingSummaryProps = {
  ratingAvg: number;
  ratingCount: number;
  /** Hides the review count — ★ 4.8 — for tight spaces like cards. */
  compact?: boolean;
  className?: string;
};

/** ★ 4.8 (40 تقييماً). With no reviews yet: a "جديد" tag instead of a 0.0 rating. */
export function RatingSummary({
  ratingAvg,
  ratingCount,
  compact = false,
  className,
}: RatingSummaryProps) {
  if (ratingCount === 0) {
    return (
      <span
        className={cn(
          'inline-flex h-6 items-center rounded-md bg-secondary/25 px-2 text-xs font-semibold text-foreground',
          className,
        )}
      >
        جديد
      </span>
    );
  }
  return (
    <span className={cn('inline-flex items-center gap-1 text-sm text-muted-foreground', className)}>
      <img
        src={starUrl}
        width={16}
        height={16}
        alt=""
        aria-hidden="true"
        className="size-4 shrink-0"
      />
      <span className="sr-only">التقييم</span>
      <bdi className="font-latin font-semibold text-foreground tabular-nums">
        {formatRating(ratingAvg)}
      </bdi>
      {!compact && <span>({reviewsCount(ratingCount)})</span>}
    </span>
  );
}
