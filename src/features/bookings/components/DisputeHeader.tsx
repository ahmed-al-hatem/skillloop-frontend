import { StatusBadge } from '@/shared/components/ui/StatusBadge';
import { Card } from '@/shared/components/ui/Card';
import { cn } from '@/shared/lib/cn';
import { formatDateTime } from '@/shared/lib/format';
import { SERVICE_TYPE_LABEL } from '../lib/bookingLabels';
import { disputeStage, disputeStageBadge } from '../lib/disputeStage';
import type { BookingDetails } from '../schemas/booking.schema';
import type { Dispute } from '../schemas/review-dispute.schema';
import { BookingIcon } from './BookingIcon';
import { DisputeProgress } from './DisputeProgress';

export type DisputeHeaderProps = { dispute: Dispute; booking: BookingDetails };

const tileClass = {
  AWAITING_REPLY: 'bg-warning-muted text-warning',
  UNDER_REVIEW: 'bg-info-muted text-info',
  RESOLVED: 'bg-success-muted text-success',
} as const;

/** Title, where the dispute stands, who it is with, WhatsApp while open, and the three steps. */
export function DisputeHeader({ dispute, booking }: DisputeHeaderProps) {
  const stage = disputeStage(dispute);
  const badge = disputeStageBadge(stage, booking.myRole);
  const { otherParty } = booking;

  return (
    <Card className="flex flex-col gap-6 p-4 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <div className="flex min-w-0 flex-1 items-start gap-3 sm:gap-4">
          <span
            className={cn(
              'grid size-11 shrink-0 place-items-center rounded-xl sm:size-12',
              tileClass[stage],
            )}
          >
            <BookingIcon name="scale" className="size-6" />
          </span>
          <div className="flex min-w-0 flex-col gap-2">
            <h1 className="text-lg/8 font-bold text-balance sm:text-2xl/10">
              نزاع على «{booking.serviceTitle}»
            </h1>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-muted-foreground">
              <StatusBadge icon={badge.icon} variant={badge.variant}>
                {badge.label}
              </StatusBadge>
              <span className="inline-flex items-center gap-1">
                <BookingIcon name="clock" className="size-4" />
                {stage === 'RESOLVED' && dispute.resolvedAt
                  ? `حُسم ${formatDateTime(dispute.resolvedAt)}`
                  : `فُتح ${formatDateTime(dispute.createdAt)}`}
              </span>
              <span className="inline-flex items-center gap-1">
                <BookingIcon name="user" className="size-4" />
                {SERVICE_TYPE_LABEL[booking.serviceType]} · مع {otherParty.fullName}
              </span>
            </div>
          </div>
        </div>
        {otherParty.whatsappUrl && (
          <a
            href={otherParty.whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-md border border-input bg-background px-4 text-sm font-medium transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <BookingIcon name="whatsapp" className="size-4.5 text-success" />
            واتساب {otherParty.fullName.split(' ')[0]}
          </a>
        )}
      </div>
      <DisputeProgress dispute={dispute} myRole={booking.myRole} />
    </Card>
  );
}
