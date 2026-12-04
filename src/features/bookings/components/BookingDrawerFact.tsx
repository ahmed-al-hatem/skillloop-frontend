import type { ReactNode } from 'react';
import pointsIconUrl from '@/shared/assets/brand/points.svg';
import { cn } from '@/shared/lib/cn';
import { DRAWER_ICONS, type DrawerIconName } from '../lib/drawerIcons';
import { DuoIcon } from './DuoIcon';

export type BookingDrawerFactProps = {
  label: string;
  /** `points`: the points coin (for the price). */
  icon: DrawerIconName | 'points';
  /** `lime` for the price tile. */
  tone?: 'accent' | 'lime';
  children: ReactNode;
};

/** One label/value in the booking drawer grid (inside a `<dl>`), with an icon tile. */
export function BookingDrawerFact({
  label,
  icon,
  tone = 'accent',
  children,
}: BookingDrawerFactProps) {
  return (
    <div className="flex min-w-0 items-center gap-2.5 rounded-2xl bg-placeholder p-2.5">
      <span
        aria-hidden="true"
        className={cn(
          'grid size-9 shrink-0 place-items-center rounded-xl',
          tone === 'lime' ? 'bg-brand-lime/25 text-foreground' : 'bg-accent text-primary',
        )}
      >
        {icon === 'points' ? (
          <img src={pointsIconUrl} alt="" className="size-[22px]" />
        ) : (
          <DuoIcon icon={DRAWER_ICONS[icon]} className="size-[18px]" />
        )}
      </span>
      <div className="flex min-w-0 flex-col">
        <dt className="text-[11.5px] text-muted-foreground">{label}</dt>
        <dd className="text-[13.5px] leading-snug font-bold">{children}</dd>
      </div>
    </div>
  );
}
