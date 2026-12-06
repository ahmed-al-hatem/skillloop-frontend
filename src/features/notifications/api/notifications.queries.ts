import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
  type InfiniteData,
  type QueryClient,
} from '@tanstack/react-query';
import type { NotificationsPage, NotificationStatus } from '../schemas/notification.schema';
import {
  getUnreadCount,
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from './notifications.api';

export const notificationsKeys = {
  all: ['notifications'] as const,
  lists: () => [...notificationsKeys.all, 'list'] as const,
  list: (status: NotificationStatus) => [...notificationsKeys.lists(), status] as const,
  unreadCount: () => [...notificationsKeys.all, 'unread-count'] as const,
};

/** Notifications per «عرض المزيد» page (the API allows up to 50). */
export const NOTIFICATIONS_PAGE_SIZE = 20;

/** The bell asks again every 60 s, and when the window gets focus (plan §3.7: polling for v1). */
export const UNREAD_POLL_MS = 60_000;

/**
 * My notifications, newest first, page by page with the backend's cursor. A notification that
 * arrives while the list is open doesn't shift the older pages, so «عرض المزيد» repeats nothing.
 */
export function useNotifications(status: NotificationStatus) {
  return useInfiniteQuery({
    queryKey: notificationsKeys.list(status),
    queryFn: ({ pageParam }) =>
      listNotifications({ status, cursor: pageParam, limit: NOTIFICATIONS_PAGE_SIZE }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: ({ nextCursor }) => nextCursor ?? undefined,
  });
}

/**
 * Unread count for the header bell. Pass `enabled: false` for visitors (the route needs a login).
 * `undefined` while loading or on error, so the bell never shows a made-up state.
 */
export function useUnreadNotificationsCount({ enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: notificationsKeys.unreadCount(),
    queryFn: getUnreadCount,
    enabled,
    refetchInterval: UNREAD_POLL_MS,
    refetchOnWindowFocus: true,
  }).data;
}

type ListCache = InfiniteData<NotificationsPage, string | undefined>;

/** Applies `update` to every cached list page, and sets the bell count. */
function patchCaches(
  queryClient: QueryClient,
  update: (page: NotificationsPage) => NotificationsPage,
  unreadCount: (old: number) => number,
) {
  queryClient.setQueriesData<ListCache>({ queryKey: notificationsKeys.lists() }, (old) =>
    old ? { ...old, pages: old.pages.map(update) } : old,
  );
  queryClient.setQueryData<number>(notificationsKeys.unreadCount(), (old) =>
    old === undefined ? old : unreadCount(old),
  );
}

/** Was this notification unread in any cached list? (Only then the counts go down.) */
function isCachedUnread(queryClient: QueryClient, id: string) {
  return queryClient
    .getQueriesData<ListCache>({ queryKey: notificationsKeys.lists() })
    .some(([, cache]) =>
      cache?.pages.some((page) => page.data.some((n) => n.id === id && n.readAt === null)),
    );
}

/**
 * Marks one notification as read. The row turns read at once (optimistic); the counts are
 * fetched again afterwards, so they end up equal to the server's whatever happened.
 */
export function useMarkNotificationRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: markNotificationRead,
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: notificationsKeys.all });
      if (!isCachedUnread(queryClient, id)) return;
      const readAt = new Date().toISOString();
      patchCaches(
        queryClient,
        (page) => ({
          ...page,
          unreadCount: Math.max(0, page.unreadCount - 1),
          data: page.data.map((n) => (n.id === id ? { ...n, readAt } : n)),
        }),
        (old) => Math.max(0, old - 1),
      );
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: notificationsKeys.all }),
  });
}

/** «تحديد الكل كمقروء»: every row turns read at once, then the lists are fetched again. */
export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: markAllNotificationsRead,
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: notificationsKeys.all });
      const readAt = new Date().toISOString();
      patchCaches(
        queryClient,
        (page) => ({
          ...page,
          unreadCount: 0,
          data: page.data.map((n) => (n.readAt ? n : { ...n, readAt })),
        }),
        () => 0,
      );
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: notificationsKeys.all }),
  });
}
