import { useState } from 'react';
import { cn } from '@/shared/lib/cn';
import type { AdminDashboardTrend } from '../schemas/dashboard.schema';

/* The drawing is 300 × 64 units, stretched to the card's width; the line sits in y 8–58. */
const WIDTH = 300;
const HEIGHT = 64;
const BOTTOM = 58;
const RANGE = 50;
const TOOLTIP_WIDTH = 140;

const tones = {
  good: 'text-success',
  bad: 'text-danger',
  neutral: 'text-soft-foreground',
} as const;

const dayFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'numeric',
  timeZone: 'UTC',
});

export type SparklineProps = {
  trend: AdminDashboardTrend;
  /** Formats one day's value for the tooltip. */
  format: (value: number) => string;
};

/** 30-day trend under a KPI, with a marker and tooltip for the hovered day. Decorative. */
export function Sparkline({ trend, format }: SparklineProps) {
  const [hovered, setHovered] = useState<number | null>(null);
  const values = trend.points.map((point) => point.value);
  const min = Math.min(...values);
  const span = Math.max(...values) - min || 1;
  const xy = values.map(
    (value, i) =>
      [(i * WIDTH) / (values.length - 1), BOTTOM - ((value - min) / span) * RANGE] as const,
  );
  const line = xy.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const point = hovered === null ? undefined : trend.points[hovered];
  const [x, y] = (hovered === null ? undefined : xy[hovered]) ?? [0, 0];
  const share = `${((x / WIDTH) * 100).toFixed(2)}%`;
  // Keep the tooltip inside the card near either end.
  const shift = x < WIDTH / 6 ? 0 : x > (WIDTH * 5) / 6 ? -TOOLTIP_WIDTH : -TOOLTIP_WIDTH / 2;

  return (
    <div
      aria-hidden="true"
      dir="ltr"
      onPointerLeave={() => setHovered(null)}
      className={cn('relative -mx-5 mt-2.5 h-16', tones[trend.sentiment])}
    >
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        preserveAspectRatio="none"
        className="block h-full w-full"
      >
        <polygon points={`0,${HEIGHT} ${line} ${WIDTH},${HEIGHT}`} className="fill-current/14" />
        <polyline
          points={line}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <svg className="absolute inset-0 h-full w-full overflow-visible">
        {point && (
          <>
            <line x1={share} x2={share} y1="0" y2={HEIGHT} className="stroke-foreground/20" />
            <circle cx={share} cy={y} r="5" className="fill-current stroke-surface stroke-3" />
            <svg x={share} y="-22" overflow="visible">
              <foreignObject x={shift} width={TOOLTIP_WIDTH} height="34">
                <span
                  dir="rtl"
                  className="mx-auto flex w-max items-center gap-2 rounded-lg border border-input bg-surface px-2.5 py-1.5 text-xs whitespace-nowrap text-foreground shadow-lg"
                >
                  <span className={cn('size-2 rounded-xs bg-current', tones[trend.sentiment])} />
                  <bdi dir="ltr" className="text-soft-foreground">
                    {dayFormat.format(new Date(point.date))}
                  </bdi>
                  <bdi dir="ltr" className="font-latin font-bold">
                    {format(point.value)}
                  </bdi>
                </span>
              </foreignObject>
            </svg>
          </>
        )}
        {trend.points.map((item, i) => (
          <rect
            key={item.date}
            x={`${(i / trend.points.length) * 100}%`}
            width={`${100 / trend.points.length}%`}
            height="100%"
            fill="transparent"
            className="cursor-crosshair"
            onPointerEnter={() => setHovered(i)}
          />
        ))}
      </svg>
    </div>
  );
}
