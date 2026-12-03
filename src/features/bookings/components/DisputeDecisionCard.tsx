import type { BookingRole } from '@/features/reviews';
import { Card } from '@/shared/components/ui/Card';
import { formatDateTime } from '@/shared/lib/format';
import { DISPUTE_DECISION_LABEL } from '../lib/disputeLabels';
import type { Dispute } from '../schemas/review-dispute.schema';
import { BookingIcon } from './BookingIcon';

export type DisputeDecisionCardProps = { dispute: Dispute; myRole: BookingRole };

/** The platform's decision on a resolved dispute: outcome, how the points were split, the note. */
export function DisputeDecisionCard({ dispute, myRole }: DisputeDecisionCardProps) {
  if (dispute.status !== 'RESOLVED' || !dispute.decision) return null;
  const receiver = dispute.receiverPercent ?? 0;
  const provider = 100 - receiver;
  const side = myRole === 'PROVIDER' ? 'provider' : 'receiver';

  return (
    <Card className="flex flex-col gap-4 border-success/40 p-4 sm:p-5">
      <header className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-success-muted text-success">
          <BookingIcon name="shield" />
        </span>
        <div className="flex flex-col gap-0.5">
          <h2 className="font-bold">قرار فريق المنصة</h2>
          <p className="text-sm text-muted-foreground">
            {DISPUTE_DECISION_LABEL[dispute.decision][side]}
            {dispute.resolvedAt && ` · ${formatDateTime(dispute.resolvedAt)}`}
          </p>
        </div>
      </header>

      <div className="flex flex-col gap-2">
        {/* Receiver's share from the start side (mirrored in RTL), provider's share fills the rest. */}
        <svg
          role="img"
          aria-label={`توزيع النقاط: ${receiver}% للعميل و${provider}% لمقدّم الخدمة`}
          className="h-2.5 w-full overflow-hidden rounded-full rtl:-scale-x-100"
        >
          <rect width="100%" height="100%" className="fill-primary" />
          <rect width={`${receiver}%`} height="100%" className="fill-info" />
        </svg>
        <div className="flex justify-between gap-2 text-xs sm:text-sm">
          <span className="flex items-center gap-1.5">
            <span aria-hidden="true" className="size-2.5 rounded-full bg-info" />
            العميل{myRole === 'RECEIVER' && ' (أنت)'}
            <b dir="ltr" className="font-latin">
              {receiver}%
            </b>
          </span>
          <span className="flex items-center gap-1.5">
            <span aria-hidden="true" className="size-2.5 rounded-full bg-primary" />
            مقدّم الخدمة{myRole === 'PROVIDER' && ' (أنت)'}
            <b dir="ltr" className="font-latin">
              {provider}%
            </b>
          </span>
        </div>
      </div>

      {dispute.adminNote && (
        <div className="flex flex-col gap-1">
          <h3 className="text-sm font-semibold">ملاحظة فريق المنصة</h3>
          <p className="rounded-lg bg-muted/60 p-3 text-sm/7 whitespace-pre-line bidi-plaintext">
            {dispute.adminNote}
          </p>
        </div>
      )}
    </Card>
  );
}
