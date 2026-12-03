import { useState } from 'react';
import { Link } from 'react-router';
import { useDisputes } from '@/admin-features/disputes';
import { ROUTES } from '@/shared/constants/routes';
import { formatNumber } from '@/shared/lib/format';
import { OLDEST_DISPUTES_PARAMS } from '../constants';
import type { AdminDashboard } from '../schemas/dashboard.schema';

const HOUR_MS = 3_600_000;

const iconProps = {
  'aria-hidden': true,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

export type AttentionAlertProps = {
  data: AdminDashboard;
  /** When `data` was loaded (ms): the age of the oldest dispute is counted from it. */
  now: number;
};

/**
 * "يحتاج انتباه": floats under the topbar when the backend raises `alerts.disputes` (🟡, it owns
 * the thresholds). The admin can dismiss it.
 */
export function AttentionAlert({ data, now }: AttentionAlertProps) {
  const [dismissed, setDismissed] = useState(false);
  const oldestCode = useDisputes(OLDEST_DISPUTES_PARAMS).data?.data[0]?.code;
  if (dismissed || !data.alerts?.disputes) return null;
  const over48h = data.openDisputesOver48h;
  const oldestHours = data.oldestOpenDisputeAt
    ? Math.floor((now - Date.parse(data.oldestOpenDisputeAt)) / HOUR_MS)
    : undefined;

  return (
    <section
      aria-label="يحتاج انتباه"
      role="status"
      className="z-40 flex items-start gap-2.5 rounded-xl border border-alert-border bg-alert py-3 ps-3.5 pe-1.5 shadow-lg md:fixed md:end-6 md:top-16 md:w-85"
    >
      <span className="flex size-8 flex-none items-center justify-center rounded-lg bg-alert-icon text-warning">
        <svg {...iconProps} strokeWidth={1.8} className="size-4.5">
          <path d="M12 3 2 20h20L12 3zM12 10v4M12 17h.01" />
        </svg>
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5 text-alert-foreground">
        <strong className="text-[14px]">يحتاج انتباه</strong>
        <p className="text-[12px] leading-relaxed">
          {over48h !== undefined ? (
            <>
              <bdi dir="ltr" className="font-latin font-bold">
                {formatNumber(over48h)}
              </bdi>{' '}
              نزاعات تجاوزت 48 ساعة
            </>
          ) : (
            'النزاعات المفتوحة تحتاج مراجعة'
          )}
          {oldestHours !== undefined && (
            <>
              {' · الأقدم '}
              <bdi dir="ltr" className="font-latin font-bold">
                {oldestHours}h
              </bdi>
              {oldestCode && (
                <>
                  {' '}
                  <bdi dir="ltr" className="font-latin">
                    #{oldestCode}
                  </bdi>
                </>
              )}
            </>
          )}
        </p>
        <Link
          to={ROUTES.admin.disputes}
          className="mt-0.5 inline-flex min-h-7 items-center gap-1 self-start text-[13px] font-bold text-warning hover:underline"
        >
          عرض النزاعات
          <svg {...iconProps} className="size-3.5 ltr:-scale-x-100">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </Link>
      </div>
      <button
        type="button"
        aria-label="إغلاق التنبيه"
        onClick={() => setDismissed(true)}
        className="flex size-8 flex-none items-center justify-center rounded-lg text-alert-foreground hover:bg-alert-icon focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none pointer-coarse:size-11"
      >
        <svg {...iconProps} className="size-4">
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      </button>
    </section>
  );
}
