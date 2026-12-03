import { Link } from 'react-router';
import {
  formatCountdown,
  getResponseState,
  isPastResponseWindow,
  useCountdown,
  type AdminDispute,
} from '@/admin-features/disputes';
import { ROUTES } from '@/shared/constants/routes';
import { cn } from '@/shared/lib/cn';
import { formatRelative } from '@/shared/lib/format';

const HOUR_MS = 3_600_000;

/** "منذ 61 ساعة": the design counts in hours past a day; minutes stay relative. */
const hoursFormat = new Intl.RelativeTimeFormat('ar-u-nu-latn');

function formatAge(createdAt: string, now: number) {
  const hours = Math.floor((now - Date.parse(createdAt)) / HOUR_MS);
  if (hours < 1) return formatRelative(createdAt, new Date(now));
  return hoursFormat.format(-hours, 'hour').replace(/^قبل /, 'منذ ');
}

export type OldestDisputeItemProps = {
  dispute: AdminDispute;
  /** When the list was loaded (ms), so rendering stays pure. */
  now: number;
};

export function OldestDisputeItem({ dispute, now }: OldestDisputeItemProps) {
  const state = getResponseState(dispute, now);
  const isLate = isPastResponseWindow(dispute, now);
  const remaining = useCountdown(state === 'waiting' ? dispute.providerResponseDueAt : undefined);

  return (
    <Link
      to={ROUTES.admin.dispute(dispute.id)}
      className={cn(
        'flex flex-col gap-1.5 rounded-xl border p-3 hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
        isLate && 'border-alert-border bg-alert-surface',
      )}
    >
      <span className="flex items-center justify-between gap-2">
        <bdi dir="ltr" className="font-latin text-[13px] font-semibold">
          {dispute.code ? `#${dispute.code}` : null}
        </bdi>
        <time
          dateTime={dispute.createdAt}
          className={cn(
            'text-[12px]',
            isLate ? 'font-semibold text-danger' : 'text-muted-foreground',
          )}
        >
          {formatAge(dispute.createdAt, now)}
        </time>
      </span>
      <span className="text-[14px]">{dispute.booking.serviceTitle}</span>
      <span className="text-[12px] text-muted-foreground">
        {state === 'responded' && 'رد مقدم الخدمة · جاهز للحل'}
        {state === 'overdue' && 'مقدم الخدمة لم يرد بعد · المهلة انتهت'}
        {state === 'waiting' && (
          <>
            بانتظار الرد
            {remaining !== null && (
              <>
                {' · متبقٍ '}
                <bdi dir="ltr" className="font-latin tabular-nums">
                  {formatCountdown(remaining)}
                </bdi>
              </>
            )}
          </>
        )}
      </span>
    </Link>
  );
}
