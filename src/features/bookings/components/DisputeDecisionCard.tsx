import { Link } from 'react-router';
import { Card } from '@/shared/components/ui/Card';
import { ROUTES } from '@/shared/constants/routes';
import { cn } from '@/shared/lib/cn';
import { formatDateTime } from '@/shared/lib/format';
import { DISPUTE_DECISION_TITLE } from '../lib/disputeLabels';
import type { BookingDetails } from '../schemas/booking.schema';
import type { Dispute } from '../schemas/review-dispute.schema';
import { BookingIcon } from './BookingIcon';

export type DisputeDecisionCardProps = { dispute: Dispute; booking: BookingDetails };

/**
 * The platform's decision on a resolved dispute: the outcome, each side's share (the backend's
 * `receiverPercent`; points are moved by the backend, so only percentages are shown) and the note.
 */
export function DisputeDecisionCard({ dispute, booking }: DisputeDecisionCardProps) {
  if (dispute.status !== 'RESOLVED' || !dispute.decision) return null;
  const receiver = dispute.receiverPercent ?? 0;
  const provider = 100 - receiver;
  const me = booking.myRole;
  const other = booking.otherParty.fullName.split(' ')[0];
  const canReview = booking.allowedActions.includes('REVIEW');

  const shares = [
    {
      key: 'receiver',
      dot: 'bg-secondary ring-1 ring-secondary-foreground/15',
      label: me === 'RECEIVER' ? 'أُعيد إليك' : `أُعيد إلى ${other}`,
      percent: receiver,
    },
    {
      key: 'provider',
      dot: 'bg-primary',
      label: me === 'PROVIDER' ? 'حصلت عليه' : `حصل عليه ${other}`,
      percent: provider,
    },
  ];

  return (
    <Card
      aria-labelledby="dispute-decision-title"
      className="flex flex-col gap-5 border-success/40 p-4 sm:p-6"
    >
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-1 items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-success-muted text-success">
            <BookingIcon name="shield" className="size-6" />
          </span>
          <div className="flex flex-col">
            <span className="text-xs font-semibold text-success">قرار فريق المنصة</span>
            <h2 id="dispute-decision-title" className="text-lg font-bold">
              {DISPUTE_DECISION_TITLE[dispute.decision]}
            </h2>
            {dispute.resolvedAt && (
              <span className="text-xs text-muted-foreground">
                {formatDateTime(dispute.resolvedAt)}
              </span>
            )}
          </div>
        </div>
        <Link
          to={ROUTES.profileTab('wallet')}
          className="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-input bg-background px-3 text-sm font-medium transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <BookingIcon name="wallet" className="size-4" />
          عرض المحفظة
        </Link>
      </header>

      <div className="flex flex-col gap-3">
        {/* The client's share from the start side (mirrored in RTL), the provider's fills the rest. */}
        <svg
          role="img"
          aria-label={`توزيع النقاط: ${receiver}% للعميل و${provider}% لمقدّم الخدمة`}
          className="h-3 w-full overflow-hidden rounded-full rtl:-scale-x-100"
        >
          <rect width="100%" height="100%" className="fill-primary" />
          <rect width={`${receiver}%`} height="100%" className="fill-secondary" />
        </svg>
        <dl className="grid grid-cols-2 gap-2.5">
          {shares.map((share) => (
            <div
              key={share.key}
              className="flex items-center gap-2.5 rounded-xl bg-results-band p-3"
            >
              <span
                aria-hidden="true"
                className={cn('size-2.5 shrink-0 rounded-full', share.dot)}
              />
              <div className="flex flex-col">
                <dt className="text-xs text-muted-foreground">{share.label}</dt>
                <dd className="text-lg font-bold">
                  <span dir="ltr" className="font-latin">
                    {share.percent}%
                  </span>
                </dd>
              </div>
            </div>
          ))}
        </dl>
      </div>

      {dispute.adminNote && (
        <figure className="flex flex-col gap-1.5">
          <figcaption className="text-sm font-semibold">ملاحظة فريق المنصة</figcaption>
          <blockquote className="rounded-lg border-s-3 border-success bg-results-band p-3 text-sm/7 whitespace-pre-line bidi-plaintext">
            {dispute.adminNote}
          </blockquote>
        </figure>
      )}

      <p className="flex items-start gap-2 text-sm/6 text-muted-foreground">
        <BookingIcon name="info" className="mt-0.5 size-4" />
        <span>
          القرار نهائي ووصل إلى الطرفين بالبريد.
          {canReview && (
            <>
              {' '}
              يمكنك الآن تقييم {other} من{' '}
              <Link
                to={ROUTES.profileTab('bookings')}
                className="font-semibold text-primary underline-offset-4 hover:underline"
              >
                حجوزاتي
              </Link>
              .
            </>
          )}
        </span>
      </p>
    </Card>
  );
}
