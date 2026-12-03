import { ErrorState } from '@/shared/components/ErrorState';
import { Button } from '@/shared/components/ui/Button';
import { useOnlineStatus } from '@/shared/hooks/useOnlineStatus';
import { useAdminDashboard } from '../api/overview.queries';
import { AttentionAlert } from '../components/AttentionAlert';
import { BookingsByStatusCard } from '../components/BookingsByStatusCard';
import { EconomySection } from '../components/EconomySection';
import { OldestDisputesCard } from '../components/OldestDisputesCard';
import { OverviewStats } from '../components/OverviewStats';

/** `/admin`: platform health at a glance. Offline, the last loaded numbers stay on screen. */
const timeFormat = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' });

const refreshIcon = (
  <svg
    aria-hidden="true"
    className="size-4.5"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M20 11a8 8 0 1 0-2.3 5.7M20 5v6h-6" />
  </svg>
);

export function OverviewPage() {
  const dashboard = useAdminDashboard();
  const isOnline = useOnlineStatus();
  const { data } = dashboard;
  // Offline before the first load: the query is paused, so show why instead of a skeleton.
  const isPausedEmpty = dashboard.isPending && dashboard.fetchStatus === 'paused';
  const isLoading = dashboard.isPending && !isPausedEmpty;
  const updatedAt =
    data?.generatedAt ??
    (dashboard.dataUpdatedAt ? new Date(dashboard.dataUpdatedAt).toISOString() : undefined);

  return (
    <div className="flex w-full max-w-300 flex-col gap-6 p-4 leading-[normal] md:px-8 md:pt-5 md:pb-10">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold">نظرة عامة على المنصة</h1>
          {updatedAt && (
            <p className="mt-0.5 text-[13px] text-muted-foreground">
              أرقام لحظية من الباكند · آخر تحديث{' '}
              <time dateTime={updatedAt} dir="ltr" className="font-latin">
                {timeFormat.format(new Date(updatedAt))}
              </time>
            </p>
          )}
        </div>
        <Button
          variant="outline"
          onClick={() => void dashboard.refetch()}
          isLoading={dashboard.isFetching && !isLoading}
          disabled={!isOnline || isLoading}
          title={isOnline ? undefined : 'غير متاح بدون اتصال'}
          className="h-11 rounded-[10px] bg-surface font-semibold"
        >
          {!(dashboard.isFetching && !isLoading) && refreshIcon}
          تحديث
        </Button>
      </header>

      {(dashboard.isError && !data) || isPausedEmpty ? (
        <ErrorState
          error={dashboard.error}
          message={
            isPausedEmpty ? 'لا يوجد اتصال بالإنترنت. ستظهر الأرقام عند عودة الاتصال.' : undefined
          }
          onRetry={isOnline ? () => void dashboard.refetch() : undefined}
          isRetrying={dashboard.isRefetching}
          className="rounded-xl border bg-surface"
        />
      ) : (
        <>
          {data && <AttentionAlert data={data} now={dashboard.dataUpdatedAt} />}
          <OverviewStats data={data} isLoading={isLoading} />
          <EconomySection />
          <div className="grid gap-4 lg:grid-cols-3">
            <BookingsByStatusCard counts={data?.bookingsByStatus} isLoading={isLoading} />
            <OldestDisputesCard />
          </div>
        </>
      )}
    </div>
  );
}
