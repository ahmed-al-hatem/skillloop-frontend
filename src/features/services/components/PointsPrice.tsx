import pointsIconUrl from '@/shared/assets/brand/points.svg';
import { cn } from '@/shared/lib/cn';
import { formatPoints } from '@/shared/lib/format';

export type PointsPriceProps = {
  /** `pricePoints` from the API. Displayed only. */
  value: number;
  className?: string;
  iconClassName?: string;
};

/** The points coin (right side in RTL) + "100 نقطة". Text size comes from `className`. */
export function PointsPrice({ value, className, iconClassName }: PointsPriceProps) {
  return (
    <span className={cn('inline-flex items-center gap-1 font-semibold', className)}>
      <img
        src={pointsIconUrl}
        width={16}
        height={16}
        alt=""
        aria-hidden="true"
        className={cn('size-4', iconClassName)}
      />
      <bdi className="font-latin tabular-nums">{formatPoints(value)}</bdi>
      <span>نقطة</span>
    </span>
  );
}
