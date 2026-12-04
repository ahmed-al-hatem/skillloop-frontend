import { Skeleton } from '@/shared/components/ui/Skeleton';
import { StatusBadge } from '@/shared/components/ui/StatusBadge';
import { cn } from '@/shared/lib/cn';
import { formatDate } from '@/shared/lib/format';
import { useDispute } from '../api/bookings.queries';
import { DISPUTE_DECISION_TITLE } from '../lib/disputeLabels';
import { disputeStage, disputeStageBadge, type DisputeStage } from '../lib/disputeStage';
import type { BookingDetails } from '../schemas/booking.schema';
import { BookingIcon } from './BookingIcon';
import { DisputeReasonTag } from './DisputeReasonTag';

export type BookingDisputeCardProps = { booking: BookingDetails & { disputeId: string } };

const tileClass: Record<DisputeStage, string> = {
  AWAITING_REPLY: 'bg-warning-muted text-warning',
  UNDER_REVIEW: 'bg-info-muted text-info',
  RESOLVED: 'bg-success-muted text-success',
};

/**
 * The dispute at the top of the booking drawer: where it stands, the reason and what happens
 * next. The way to the full page is the footer link (`BookingDisputeLink`).
 */
export function BookingDisputeCard({ booking }: BookingDisputeCardProps) {
  const query = useDispute(booking.disputeId);
  const dispute = query.data;
  const provider = booking.myRole === 'PROVIDER';
  const other = booking.otherParty.fullName.split(' ')[0];

  if (!dispute)
    return (
      <section className="flex items-center gap-3 rounded-xl border border-border bg-card p-3.5">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-muted text-muted-foreground">
          <BookingIcon name="scale" />
        </span>
        {query.isError ? (
          <p className="text-sm text-muted-foreground">
            على هذا الحجز نزاع. افتح صفحة النزاع لعرض تفاصيله.
          </p>
        ) : (
          <div
            aria-busy="true"
            aria-label="جارٍ تحميل النزاع"
            className="flex flex-1 flex-col gap-2"
          >
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-3.5 w-3/4" />
          </div>
        )}
      </section>
    );

  const stage = disputeStage(dispute);
  const badge = disputeStageBadge(stage, booking.myRole);
  const next =
    stage === 'RESOLVED'
      ? dispute.decision && DISPUTE_DECISION_TITLE[dispute.decision]
      : stage === 'UNDER_REVIEW'
        ? 'وصل رد مقدّم الخدمة، ويراجع فريق المنصة أدلة الطرفين الآن.'
        : provider
          ? `اطّلع على شكوى ${other} وأرسل ردك مع ما يدعمه. يمكنك الرد مرة واحدة.`
          : `بانتظار رد ${other}، ثم يراجع فريق المنصة الأمر ويصدر قراره.`;

  return (
    <section
      aria-label="النزاع على هذا الحجز"
      className="flex flex-col gap-3 rounded-xl border border-border bg-card p-3.5"
    >
      <div className="flex items-start gap-3">
        <span
          className={cn('grid size-10 shrink-0 place-items-center rounded-xl', tileClass[stage])}
        >
          <BookingIcon name="scale" />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <b className="text-sm">{stage === 'RESOLVED' ? 'حُسم النزاع' : 'نزاع على هذا الحجز'}</b>
            <StatusBadge icon={badge.icon} variant={badge.variant}>
              {badge.label}
            </StatusBadge>
          </div>
          <span className="text-xs text-muted-foreground">
            {stage === 'RESOLVED' && dispute.resolvedAt
              ? `حُسم في ${formatDate(dispute.resolvedAt)}`
              : `فُتح في ${formatDate(dispute.createdAt)}`}
          </span>
        </div>
      </div>
      <div className="flex flex-col gap-2 rounded-lg bg-results-band p-3">
        <DisputeReasonTag reason={dispute.reason} />
        {next && <p className="text-sm/6">{next}</p>}
      </div>
    </section>
  );
}
