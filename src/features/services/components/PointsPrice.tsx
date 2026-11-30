import pointsIconUrl from '@/shared/assets/brand/points.svg';
import { cn } from '@/shared/lib/cn';
import { formatPoints } from '@/shared/lib/format';

export type PointsPriceProps = {
  /** `pricePoints` from the API. Displayed only. */
  value: number;
  className?: string;
  iconClassName?: string;
};

/** "100 نقطة" + the points coin, as on the skills page design. Text size comes from `className`. */
export function PointsPrice({ value, className, iconClassName }: PointsPriceProps) {
  return (
    <span className={cn('inline-flex items-center gap-1 font-semibold', className)}>
      <bdi className="font-latin tabular-nums">{formatPoints(value)}</bdi>
      <span>نقطة</span>
      <img src={pointsIconUrl} alt="" aria-hidden="true" className={cn('size-4', iconClassName)} />
    </span>
  );
}
