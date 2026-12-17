import type { ReactNode } from 'react';
import { Link } from 'react-router';
import pointsIconUrl from '@/shared/assets/brand/points.svg';
import { cn } from '@/shared/lib/cn';
import { formatNumber } from '@/shared/lib/format';
import type { AdminDashboardTrend } from '../schemas/dashboard.schema';
import { Sparkline } from './Sparkline';

const chipTones = {
  good: 'bg-success-muted text-success',
  bad: 'bg-danger-muted text-danger',
  neutral: 'bg-muted text-soft-foreground',
} as const;

/** 8 → "+8%", -22 → "−22%" (real minus sign, as in the design). */
function formatChange(percent: number) {
  const sign = percent > 0 ? '+' : percent < 0 ? '−' : '';
  return `${sign}${formatNumber(Math.abs(percent))}%`;
}

export type KpiCardProps = {
  label: string;
  value: number;
  format: (value: number) => string;
  to: string;
  sub?: ReactNode;
  /** Shows the points coin after the number. */
  points?: boolean;
  /** Historical points and the comparison percentage, when available. */
  trend?: AdminDashboardTrend | undefined;
};

/** One dashboard metric: label, big number, change chip, context and 30-day trend. */
export function KpiCard({ label, value, format, to, sub, points, trend }: KpiCardProps) {
  return (
    <Link
      to={to}
      className={cn(
        'flex min-w-0 flex-col gap-1.5 overflow-hidden rounded-xl border bg-surface px-5 pt-5 text-card-foreground transition duration-micro hover:-translate-y-0.75 hover:border-input hover:shadow-lg focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
        !trend && 'pb-5',
      )}
    >
      <span className="text-[14px] font-semibold">{label}</span>
      <span className="flex items-center justify-between gap-2.5">
        <span className="inline-flex items-center gap-2">
          <bdi dir="ltr" className="font-latin text-[30px] leading-[1.15] font-bold tracking-tight">
            {format(value)}
          </bdi>
          {points && <img src={pointsIconUrl} alt="نقطة" className="size-6 shrink-0" />}
        </span>
        {trend && typeof trend.changePercent === 'number' && (
          <bdi
            dir="ltr"
            className={cn(
              'rounded-md border border-current/30 px-2 py-1.25 font-latin text-[12px] leading-none font-semibold',
              chipTones[trend.sentiment],
            )}
          >
            {formatChange(trend.changePercent)}
          </bdi>
        )}
      </span>
      {sub && (
        <span
          title={typeof sub === 'string' ? sub : undefined}
          className="truncate text-[13px] text-muted-foreground"
        >
          {sub}
        </span>
      )}
      {trend && <Sparkline trend={trend} format={format} />}
    </Link>
  );
}
