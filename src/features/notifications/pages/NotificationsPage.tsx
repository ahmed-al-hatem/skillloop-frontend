import { EmptyState } from '@/shared/components/EmptyState';
import { ErrorState } from '@/shared/components/ErrorState';
import { Button } from '@/shared/components/ui/Button';
import { useTabParam } from '@/shared/hooks/useTabParam';
import { useToast } from '@/shared/hooks/useToast';
import { uniqueById } from '@/shared/lib/uniqueById';
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
  useUnreadNotificationsCount,
} from '../api/notifications.queries';
import { NotificationGroups } from '../components/NotificationGroups';
import { NotificationIcon } from '../components/NotificationIcon';
import { NotificationsFilter } from '../components/NotificationsFilter';
import { NotificationsSkeleton } from '../components/NotificationsSkeleton';
import { useNow } from '../hooks/useNow';
import { NOTIFICATION_BELL_ICON } from '../lib/notificationTypes';
import type { Notification } from '../schemas/notification.schema';

const STATUSES = ['all', 'unread'] as const;

/**
 * `/notifications` (members only): newest first, «الكل» or «غير المقروءة» (`?status=unread`),
 * grouped by local day, «عرض المزيد» for older pages. A click marks a row read and opens its page.
 */
export function NotificationsPage() {
  const [status, setStatus] = useTabParam(STATUSES, { param: 'status' });
  const list = useNotifications(status);
  const bellCount = useUnreadNotificationsCount();
  const markRead = useMarkNotificationRead();
  const markAll = useMarkAllNotificationsRead();
  const toast = useToast();
  const now = useNow();

  // The list's own count is the freshest (it moves with the rows); the bell's while it loads.
  const unreadCount = list.data?.pages[0]?.unreadCount ?? bellCount;
  const hasUnread = Boolean(unreadCount);

  function open(notification: Notification) {
    if (notification.readAt === null) markRead.mutate(notification.id);
  }

  function readAll() {
    markAll.mutate(undefined, {
      onError: (error) =>
        toast.error('تعذّر تحديد الإشعارات كمقروءة', { description: error.message }),
    });
  }

  function content() {
    if (list.isPending) return <NotificationsSkeleton />;
    if (list.isError)
      return (
        <ErrorState
          title="تعذّر تحميل الإشعارات"
          error={list.error}
          onRetry={() => void list.refetch()}
          isRetrying={list.isRefetching}
          className="rounded-[20px] border border-border bg-card py-12"
        />
      );

    const items = uniqueById(list.data.pages.flatMap((page) => page.data));
    if (items.length === 0) {
      const allRead = status === 'unread';
      return (
        <EmptyState
          variant={allRead ? 'success' : 'default'}
          icon={
            allRead ? undefined : (
              <NotificationIcon icon={NOTIFICATION_BELL_ICON} className="size-7" />
            )
          }
          title={allRead ? 'قرأت كل إشعاراتك' : 'لا توجد إشعارات بعد'}
          description={
            allRead
              ? 'سنخبرك هنا فور وصول طلب حجز أو أي تحديث جديد.'
              : 'ستظهر هنا طلبات الحجز وتحديثاتها، والنقاط التي تصل إلى محفظتك.'
          }
          action={
            allRead ? (
              <Button variant="outline" className="rounded-xl" onClick={() => setStatus('all')}>
                عرض كل الإشعارات
              </Button>
            ) : undefined
          }
          className="rounded-[20px] border-solid bg-card px-6 py-14"
        />
      );
    }

    return (
      <>
        <NotificationGroups items={items} onOpen={open} now={now} />
        {list.hasNextPage && (
          <Button
            variant="outline"
            className="h-11 self-center rounded-xl bg-card px-6 font-semibold"
            isLoading={list.isFetchingNextPage}
            onClick={() => void list.fetchNextPage()}
          >
            عرض المزيد
          </Button>
        )}
      </>
    );
  }

  return (
    <>
      <title>الإشعارات · SkillLoop</title>
      <div className="-mb-[67px] min-h-svh bg-results-band bg-page-wash bg-size-[100%_560px] bg-no-repeat pb-[67px]">
        <div className="mx-auto flex w-full max-w-[760px] flex-col gap-5 px-4 pt-7 pb-16 sm:gap-6 sm:px-6 sm:pt-12 sm:pb-24">
          <header className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <h1 className="text-[26px] leading-snug font-extrabold sm:text-[32px]">الإشعارات</h1>
              {hasUnread && (
                <span
                  dir="ltr"
                  className="inline-flex h-7 min-w-7 items-center justify-center rounded-full bg-brand-lime px-2.5 font-latin text-sm font-bold text-brand-charcoal"
                >
                  {unreadCount}
                  <span className="sr-only"> غير مقروءة</span>
                </span>
              )}
            </div>
            {hasUnread && (
              <Button
                variant="ghost"
                isLoading={markAll.isPending}
                onClick={readAll}
                className="-me-2 h-11 rounded-xl px-3 text-[15px] font-bold text-foreground light:text-primary"
              >
                {!markAll.isPending && (
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className="size-4.5"
                  >
                    <path d="M2 12.5l4.5 4.5L15 8.5M11 16.5l.5.5L22 6.5" />
                  </svg>
                )}
                تحديد الكل كمقروء
              </Button>
            )}
          </header>

          <NotificationsFilter value={status} onChange={setStatus} unreadCount={unreadCount} />

          <section
            aria-label="قائمة الإشعارات"
            aria-busy={list.isFetching}
            className="flex flex-col gap-6"
          >
            {content()}
          </section>
        </div>
      </div>
    </>
  );
}
