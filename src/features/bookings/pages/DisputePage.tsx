import { Link, useParams, useSearchParams } from 'react-router';
import { toApiError } from '@/shared/api/client';
import { ErrorState } from '@/shared/components/ErrorState';
import { ROUTES } from '@/shared/constants/routes';
import { useBooking, useDispute } from '../api/bookings.queries';
import { BookingIcon } from '../components/BookingIcon';
import { DisputeDecisionCard } from '../components/DisputeDecisionCard';
import { DisputeHeader } from '../components/DisputeHeader';
import { DisputeNextStep } from '../components/DisputeNextStep';
import { DisputePageSkeleton } from '../components/DisputePageSkeleton';
import { DisputeReasonTag } from '../components/DisputeReasonTag';
import { DisputeReplyTips } from '../components/DisputeReplyTips';
import { DisputeResponseDialog } from '../components/DisputeResponseDialog';
import { DisputeStatement } from '../components/DisputeStatement';
import { DisputeSummary } from '../components/DisputeSummary';

const linkClass =
  'rounded-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none';

/**
 * `/disputes/:id` — one dispute for either side of its booking: where it stands, the complaint,
 * the provider's reply and, once resolved, the platform's decision. `?respond=1` opens the
 * provider's reply dialog (the booking drawer links here with it).
 */
export function DisputePage() {
  const { id = '' } = useParams();
  const [params, setParams] = useSearchParams();
  const disputeQuery = useDispute(id);
  const bookingQuery = useBooking(disputeQuery.data?.bookingId ?? null);

  function content() {
    if (disputeQuery.isError || bookingQuery.isError) {
      const failed = disputeQuery.isError ? disputeQuery : bookingQuery;
      const status = toApiError(failed.error).status;
      if (status === 404 || status === 403)
        return (
          <ErrorState
            title="لا يمكن عرض هذا النزاع"
            message="قد يكون الرابط غير صحيح، أو أن النزاع على حجز لست طرفاً فيه."
            error={failed.error}
            className="rounded-xl border border-border bg-card py-12"
          />
        );
      return (
        <ErrorState
          title="تعذّر تحميل النزاع"
          error={failed.error}
          onRetry={() => void failed.refetch()}
          isRetrying={failed.isFetching}
          className="rounded-xl border border-border bg-card py-12"
        />
      );
    }
    const dispute = disputeQuery.data;
    const booking = bookingQuery.data;
    if (!dispute || !booking) return <DisputePageSkeleton />;

    const provider = booking.myRole === 'PROVIDER';
    const other = booking.otherParty;
    const me = { name: 'أنت', photoUrl: null, isMe: true };
    const them = { name: other.fullName, photoUrl: other.photoUrl, isMe: false };
    const canRespond =
      provider &&
      dispute.status === 'OPEN' &&
      dispute.providerResponse === null &&
      booking.allowedActions.includes('RESPOND_TO_DISPUTE');
    const respondOpen = canRespond && params.get('respond') === '1';
    const setRespond = (open: boolean) =>
      setParams(open ? { respond: '1' } : {}, { replace: true });

    return (
      <>
        <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="flex min-w-0 flex-col gap-4">
            <DisputeHeader dispute={dispute} booking={booking} />
            <DisputeNextStep
              dispute={dispute}
              booking={booking}
              onRespond={canRespond ? () => setRespond(true) : undefined}
            />
            <DisputeDecisionCard dispute={dispute} booking={booking} />

            {dispute.status === 'RESOLVED' && (
              <h2 className="mt-2 text-base font-bold">أدلة الطرفين</h2>
            )}
            <DisputeStatement
              title={provider ? `شكوى ${other.fullName.split(' ')[0]}` : 'شكواك'}
              author={{ ...(provider ? them : me), role: 'العميل' }}
              sentAt={dispute.createdAt}
              text={dispute.description}
              images={dispute.receiverImages}
              tag={<DisputeReasonTag reason={dispute.reason} />}
            />
            <DisputeStatement
              title={provider ? 'ردّك' : `رد ${other.fullName.split(' ')[0]}`}
              author={{ ...(provider ? me : them), role: 'مقدّم الخدمة' }}
              sentAt={dispute.providerRespondedAt}
              text={dispute.providerResponse}
              images={dispute.providerImages}
              tag={
                dispute.providerResponse !== null && (
                  <span className="inline-flex h-7 items-center gap-1.5 rounded-md bg-muted px-2.5 text-xs font-semibold text-muted-foreground">
                    <BookingIcon name="lock" className="size-3.5" />
                    رد نهائي
                  </span>
                )
              }
              empty={
                <>
                  <BookingIcon name="message" className="size-6 text-muted-foreground" />
                  <b className="text-sm">
                    {canRespond
                      ? 'لم ترسل ردك بعد'
                      : dispute.status === 'RESOLVED'
                        ? 'لم يُرسل مقدّم الخدمة رداً قبل القرار'
                        : provider
                          ? 'لم يُرسل رد'
                          : 'لم يصل رد بعد'}
                  </b>
                  <span className="text-xs text-muted-foreground">
                    {canRespond
                      ? 'نص حتى 2000 حرف وحتى 5 صور، ولا يمكن تعديله بعد الإرسال.'
                      : dispute.status === 'OPEN' && !provider
                        ? 'يظهر رد مقدّم الخدمة هنا فور إرساله.'
                        : null}
                  </span>
                </>
              }
            />
          </div>

          <aside aria-label="ملخص" className="flex flex-col gap-4 lg:sticky lg:top-24">
            <DisputeSummary booking={booking} />
            {canRespond && <DisputeReplyTips />}
          </aside>
        </div>

        {respondOpen && (
          <DisputeResponseDialog
            dispute={dispute}
            receiverName={other.fullName}
            onClose={() => setRespond(false)}
          />
        )}
      </>
    );
  }

  return (
    <div className="-mb-[67px] min-h-svh bg-results-band bg-page-wash bg-size-[100%_560px] bg-no-repeat pb-[67px]">
      <div className="mx-auto flex w-full max-w-[1120px] flex-col gap-4 px-4 pt-5 pb-14 sm:px-8 sm:pt-7">
        <title>النزاع · SkillLoop</title>
        <nav aria-label="مسار الصفحة">
          <ol className="flex flex-wrap items-center gap-1.5 text-sm">
            <li>
              <Link to={ROUTES.profile} className={linkClass}>
                ملفي الشخصي
              </Link>
            </li>
            <li aria-hidden="true">
              <BookingIcon name="arrowNext" className="size-3.5 text-muted-foreground" />
            </li>
            <li>
              <Link to={ROUTES.profileTab('bookings')} className={linkClass}>
                حجوزاتي
              </Link>
            </li>
            <li aria-hidden="true">
              <BookingIcon name="arrowNext" className="size-3.5 text-muted-foreground" />
            </li>
            <li aria-current="page" className="font-semibold">
              النزاع
            </li>
          </ol>
        </nav>
        {content()}
      </div>
    </div>
  );
}
