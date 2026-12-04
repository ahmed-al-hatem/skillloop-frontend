import { PointsAmount } from '@/shared/components/ui/PointsAmount';
import { Skeleton } from '@/shared/components/ui/Skeleton';
import { StatusBadge } from '@/shared/components/ui/StatusBadge';
import { cn } from '@/shared/lib/cn';
import { formatDate } from '@/shared/lib/format';
import { useDispute } from '../api/bookings.queries';
import { DISPUTE_DECISION_TITLE } from '../lib/disputeLabels';
import { disputeStage, disputeStageBadge, type DisputeStage } from '../lib/disputeStage';
import { STATUS_ICONS } from '../lib/statusIcons';
import type { BookingDetails } from '../schemas/booking.schema';
import { BookingIcon } from './BookingIcon';
import { DisputeReasonTag } from './DisputeReasonTag';
import { DuoIcon } from './DuoIcon';

export type BookingDisputeCardProps = { booking: BookingDetails & { disputeId: string } };

const STEPS = ['فتح العميل النزاع', 'ردّ مقدّم الخدمة', 'قرار فريق المنصة'] as const;
/** Index of the step in progress per stage (3 = all done). */
const CURRENT: Record<DisputeStage, number> = { AWAITING_REPLY: 1, UNDER_REVIEW: 2, RESOLVED: 3 };
const CARD = 'rounded-[20px] bg-surface p-4 shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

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
      <section className={cn('flex items-center gap-3', CARD)}>
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-accent text-primary">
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

  const current = CURRENT[stage];

  return (
    <section aria-label="النزاع على هذا الحجز" className={cn('flex flex-col gap-3.5', CARD)}>
      <div className="flex items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-accent text-primary">
          <DuoIcon icon={STATUS_ICONS.DISPUTED} className="size-6" />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <b className="text-[15px] font-extrabold">
            {stage === 'RESOLVED' ? 'حُسم النزاع' : 'نزاع على هذا الحجز'}
          </b>
          <span className="text-xs text-muted-foreground">
            {stage === 'RESOLVED' && dispute.resolvedAt
              ? `حُسم في ${formatDate(dispute.resolvedAt)}`
              : `فُتح في ${formatDate(dispute.createdAt)}`}
          </span>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <DisputeReasonTag reason={dispute.reason} />
        <StatusBadge icon={badge.icon} variant={badge.variant}>
          {badge.label}
        </StatusBadge>
      </div>
      <ol aria-label="مراحل النزاع" className="flex flex-col gap-2 rounded-2xl bg-placeholder p-3">
        {STEPS.map((label, i) => {
          const done = i < current;
          const now = i === current;
          return (
            <li
              key={label}
              aria-current={now ? 'step' : undefined}
              className={cn(
                'flex items-center gap-2.5 text-[13px]',
                done || now ? 'font-bold text-foreground' : 'text-muted-foreground',
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  'grid size-5 shrink-0 place-items-center rounded-full',
                  done && 'bg-primary text-primary-foreground',
                  now && 'bg-brand-lime ring-4 ring-brand-lime/30',
                  !done && !now && 'border-2 border-border',
                )}
              >
                {done && <BookingIcon name="check" className="size-3" strokeWidth={3} />}
              </span>
              {label}
              {done && <span className="sr-only"> (تمّ)</span>}
            </li>
          );
        })}
      </ol>
      {next && <p className="text-[13px] leading-[1.7] text-soft-foreground">{next}</p>}
      {stage !== 'RESOLVED' && (
        <p className="flex items-center gap-2 rounded-2xl bg-accent px-3.5 py-2.5 text-[13px]">
          <BookingIcon name="lock" className="size-4 text-primary" />
          <span>
            النقاط (<PointsAmount value={booking.pricePoints} />) محجوزة حتى صدور القرار.
          </span>
        </p>
      )}
    </section>
  );
}
