import { useState } from 'react';
import { Link } from 'react-router';
import { EmptyState } from '@/shared/components/EmptyState';
import { ErrorState } from '@/shared/components/ErrorState';
import { Pagination } from '@/shared/components/ui/Pagination';
import { Tabs } from '@/shared/components/ui/Tabs';
import { ROUTES } from '@/shared/constants/routes';
import { useBookingCounts, useBookings, usePendingProviderCount } from '../api/bookings.queries';
import { BOOKING_STATUS } from '../lib/bookingLabels';
import type { BookingListRole, BookingStatus } from '../schemas/booking.schema';
import { BookingActionButtons } from './BookingActionButtons';
import { BookingActionDialogs, type BookingActionTarget } from './BookingActionDialogs';
import { BookingCard } from './BookingCard';
import { BookingDetailDrawer } from './BookingDetailDrawer';
import { BookingListSkeleton } from './BookingListSkeleton';
import { BookingStatusFilter } from './BookingStatusFilter';

const PAGE_SIZE = 20;

const ROLE_COPY = {
  receiver: {
    tab: 'طلباتي للخدمات',
    heading: 'الخدمات التي حجزتها',
    sub: 'رتّبناها من الأحدث.',
    emptyTitle: 'لم تحجز أي خدمة بعد',
    emptyBody: 'تصفّح مهارات الأعضاء واحجز ما تحتاجه بنقاطك.',
  },
  provider: {
    tab: 'طلبات العملاء',
    heading: 'الطلبات على خدماتك',
    sub: 'رتّبناها من الأحدث. الطلبات التي تنتظر ردك مميزة.',
    emptyTitle: 'لم تصلك طلبات على خدماتك بعد',
    emptyBody: 'عندما يحجز أحد الأعضاء إحدى خدماتك، يظهر طلبه هنا لتقبله أو ترفضه.',
  },
} as const;

/** «حجوزاتي» tab of `/me`: both sides of my bookings with status filters. */
export function BookingsTab() {
  const [role, setRole] = useState<BookingListRole>('receiver');
  const [status, setStatus] = useState<BookingStatus | null>(null);
  const [page, setPage] = useState(1);
  const [openId, setOpenId] = useState<string | null>(null);
  const [target, setTarget] = useState<BookingActionTarget | null>(null);

  const receiverTotal = useBookings({ role: 'receiver', pageSize: 1 }).data?.meta.total;
  const providerTotal = useBookings({ role: 'provider', pageSize: 1 }).data?.meta.total;
  const pending = usePendingProviderCount() ?? 0;
  const counts = useBookingCounts(role);
  const list = useBookings({ role, status: status ?? undefined, page, pageSize: PAGE_SIZE });
  const copy = ROLE_COPY[role];

  function changeRole(next: BookingListRole) {
    setRole(next);
    setStatus(null);
    setPage(1);
  }

  function changeStatus(next: BookingStatus | null) {
    setStatus(next);
    setPage(1);
  }

  const roleLabel = (key: BookingListRole, total: number | undefined, waiting = 0) => (
    <>
      {ROLE_COPY[key].tab}
      {total !== undefined && (
        <span dir="ltr" className="font-latin text-xs opacity-70">
          {total}
        </span>
      )}
      {waiting > 0 && (
        <span className="rounded-full bg-primary px-2 text-xs leading-5 font-bold text-primary-foreground">
          {waiting}
          {/* Number only on phones, so the switcher fits 360–390px; screen readers get it all. */}
          <span className="max-sm:sr-only"> بانتظار ردك</span>
        </span>
      )}
    </>
  );

  function renderList() {
    if (list.isPending) return <BookingListSkeleton />;
    if (list.isError)
      return (
        <ErrorState
          error={list.error}
          onRetry={() => void list.refetch()}
          isRetrying={list.isFetching}
        />
      );
    const items = list.data.data;
    if (items.length === 0 && status)
      return (
        <EmptyState
          variant="filtered"
          title={`لا توجد حجوزات بحالة «${BOOKING_STATUS[status].label}»`}
          description="جرّب حالة أخرى أو اعرض كل الحجوزات."
          onClearFilters={() => changeStatus(null)}
        />
      );
    if (items.length === 0)
      return (
        <EmptyState
          title={copy.emptyTitle}
          description={copy.emptyBody}
          action={
            role === 'receiver' && (
              <Link
                to={ROUTES.skills}
                className="inline-flex h-10 items-center rounded-lg bg-primary px-4 font-bold text-primary-foreground"
              >
                استكشف المهارات
              </Link>
            )
          }
        />
      );
    return (
      <>
        <ul aria-label={copy.heading} className="flex flex-col gap-2.5">
          {items.map((booking) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              onOpen={setOpenId}
              onAccept={(b) => setTarget({ booking: b, action: 'ACCEPT' })}
              onDecline={(b) => setTarget({ booking: b, action: 'DECLINE' })}
            />
          ))}
        </ul>
        {list.data.meta.total > PAGE_SIZE && (
          <Pagination meta={list.data.meta} onPageChange={setPage} />
        )}
      </>
    );
  }

  return (
    <section
      aria-labelledby="bookings-heading"
      className="flex flex-col gap-4 rounded-2xl border border-border bg-surface-raised p-4 sm:p-5 md:px-5.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="bookings-heading" className="text-lg font-bold">
          حجوزاتي
        </h2>
        <Tabs
          variant="segmented"
          label="نوع الطلبات"
          value={role}
          onValueChange={changeRole}
          className="max-w-full overflow-x-auto"
          items={[
            { value: 'receiver', label: roleLabel('receiver', receiverTotal) },
            { value: 'provider', label: roleLabel('provider', providerTotal, pending) },
          ]}
        />
      </div>
      <div className="-mt-1 flex flex-wrap items-baseline gap-2">
        <b className="text-sm">{copy.heading}</b>
        <span className="text-xs text-muted-foreground">{copy.sub}</span>
      </div>
      {(counts.total ?? 0) > 0 && (
        <BookingStatusFilter value={status} onChange={changeStatus} counts={counts} />
      )}
      {renderList()}
      <BookingDetailDrawer
        bookingId={openId}
        onClose={() => setOpenId(null)}
        renderActions={(booking) => (
          <BookingActionButtons
            booking={booking}
            onAction={(action) => setTarget({ booking, action })}
          />
        )}
      />
      <BookingActionDialogs target={target} onClose={() => setTarget(null)} />
    </section>
  );
}
