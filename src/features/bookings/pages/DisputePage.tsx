import { Link, useParams, useSearchParams } from 'react-router';
import { ErrorState } from '@/shared/components/ErrorState';
import { Button } from '@/shared/components/ui/Button';
import { Card } from '@/shared/components/ui/Card';
import { StatusBadge } from '@/shared/components/ui/StatusBadge';
import { ROUTES } from '@/shared/constants/routes';
import { formatDateTime } from '@/shared/lib/format';
import { useBooking, useDispute } from '../api/bookings.queries';
import { BookingIcon } from '../components/BookingIcon';
import { DisputeDecisionCard } from '../components/DisputeDecisionCard';
import { DisputePageSkeleton } from '../components/DisputePageSkeleton';
import { DisputeProgress } from '../components/DisputeProgress';
import { DisputeReasonTag } from '../components/DisputeReasonTag';
import { DisputeResponseDialog } from '../components/DisputeResponseDialog';
import { DisputeStatement } from '../components/DisputeStatement';
import { DisputeSummary } from '../components/DisputeSummary';
import { BOOKING_STATUS } from '../lib/bookingLabels';

/**
 * `/disputes/:id` — one dispute for either side of its booking: the complaint, the provider's
 * reply and, once resolved, the platform's decision. `?respond=1` opens the provider's reply dialog.
 */
export function DisputePage() {
  const { id = '' } = useParams();
  const [params, setParams] = useSearchParams();
  const disputeQuery = useDispute(id);
  const bookingQuery = useBooking(disputeQuery.data?.bookingId ?? null);

  function content() {
    if (disputeQuery.isError || bookingQuery.isError) {
      const failed = disputeQuery.isError ? disputeQuery : bookingQuery;
      return (
        <ErrorState
          title="تعذّر عرض النزاع"
          error={failed.error}
          onRetry={() => void failed.refetch()}
          isRetrying={failed.isFetching}
        />
      );
    }
    const dispute = disputeQuery.data;
    const booking = bookingQuery.data;
    if (!dispute || !booking) return <DisputePageSkeleton />;

    const provider = booking.myRole === 'PROVIDER';
    const other = booking.otherParty.fullName;
    const status = BOOKING_STATUS[booking.status];
    const canRespond =
      provider &&
      dispute.status === 'OPEN' &&
      dispute.providerResponse === null &&
      booking.allowedActions.includes('RESPOND_TO_DISPUTE');
    const respondOpen = canRespond && params.get('respond') === '1';
    const setRespond = (open: boolean) =>
      setParams(open ? { respond: '1' } : {}, { replace: true });

    const respondButton = canRespond && (
      <Button onClick={() => setRespond(true)} className="max-sm:w-full">
        <BookingIcon name="pencil" className="size-4.5" />
        الرد على النزاع
      </Button>
    );

    return (
      <>
        <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="flex flex-col gap-4">
            <Card className="flex flex-col gap-5 p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 flex-col gap-1.5">
                  <StatusBadge variant={status.variant} className="self-start">
                    {status.label}
                  </StatusBadge>
                  <h1 className="text-xl font-bold sm:text-2xl">
                    نزاع على «{booking.serviceTitle}»
                  </h1>
                  <p className="text-sm text-muted-foreground">
                    {provider ? `فتحه ${other}` : 'فتحته أنت'} في{' '}
                    {formatDateTime(dispute.createdAt)}
                  </p>
                </div>
                {respondButton}
              </div>
              <DisputeProgress dispute={dispute} />
              {dispute.status === 'OPEN' && (
                <p className="rounded-lg bg-accent px-3 py-2.5 text-sm/7 text-accent-foreground">
                  {canRespond
                    ? `فتح ${other} نزاعاً على هذا الحجز. اطّلع على شكواه وأرسل ردك مع ما يدعمه، يمكنك الرد مرة واحدة.`
                    : 'يراجع فريق المنصة أقوال الطرفين والمرفقات، ويصلكما إشعار عند صدور القرار.'}
                </p>
              )}
            </Card>

            <DisputeDecisionCard dispute={dispute} myRole={booking.myRole} />

            <DisputeStatement
              title="الشكوى"
              author={provider ? `من ${other}` : 'منك'}
              sentAt={dispute.createdAt}
              text={dispute.description}
              images={dispute.receiverImages}
              tag={<DisputeReasonTag reason={dispute.reason} />}
            />

            <DisputeStatement
              title="رد مقدّم الخدمة"
              author={provider ? 'منك' : `من ${other}`}
              sentAt={dispute.providerRespondedAt}
              text={dispute.providerResponse}
              images={dispute.providerImages}
              empty={
                canRespond ? (
                  <>
                    <span>لم ترسل ردك بعد.</span>
                    {respondButton}
                  </>
                ) : dispute.status === 'OPEN' ? (
                  provider ? (
                    'لم يُرسل رد.'
                  ) : (
                    `بانتظار رد ${other}.`
                  )
                ) : (
                  'لم يُرسل مقدّم الخدمة رداً قبل القرار.'
                )
              }
            />
          </div>

          <aside className="lg:sticky lg:top-20">
            <DisputeSummary booking={booking} />
          </aside>
        </div>

        {respondOpen && (
          <DisputeResponseDialog
            disputeId={dispute.id}
            receiverName={other}
            onClose={() => setRespond(false)}
          />
        )}
      </>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-4 px-4 pt-6 pb-14 sm:px-8">
      <nav aria-label="مسار التنقل">
        <Link
          to={ROUTES.profileTab('bookings')}
          className="inline-flex items-center gap-1 text-sm font-semibold text-muted-foreground hover:text-foreground"
        >
          <BookingIcon name="arrowBack" className="size-4" />
          حجوزاتي
        </Link>
      </nav>
      {content()}
    </div>
  );
}
