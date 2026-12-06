import { api } from '@/shared/api/client';
import {
  NotificationSchema,
  NotificationsPageSchema,
  ReadAllResponseSchema,
  UnreadCountSchema,
  type Notification,
  type NotificationsPage,
  type NotificationsParams,
  type ReadAllResponse,
} from '../schemas/notification.schema';

/*
 * PROPOSED, not in `docs/back-docs/openapi.yaml` yet: the backend adds the `Notifications` tag in
 * contract 1.4.6 (notifications plan §3.5). Shapes here follow that plan; update them if the
 * published contract differs.
 */

/**
 * `GET /notifications` — mine, newest first, `all` or `unread` only, with the unread count.
 * Page by page with `cursor` (the previous page's `nextCursor`) and `limit`.
 * 400 `VALIDATION_ERROR` on a cursor the backend did not issue.
 */
export async function listNotifications(
  params: NotificationsParams = {},
): Promise<NotificationsPage> {
  const res = await api.get('/notifications', { params });
  return NotificationsPageSchema.parse(res.data);
}

/** `GET /notifications/unread-count` — one cheap count, for the header bell. */
export async function getUnreadCount(): Promise<number> {
  const res = await api.get('/notifications/unread-count');
  return UnreadCountSchema.parse(res.data).unreadCount;
}

/**
 * `POST /notifications/{id}/read` — idempotent: reading again keeps the first `readAt`.
 * 404 `NOT_FOUND` (unknown id), 403 `FORBIDDEN` (someone else's).
 */
export async function markNotificationRead(id: string): Promise<Notification> {
  const res = await api.post(`/notifications/${id}/read`);
  return NotificationSchema.parse(res.data);
}

/** `POST /notifications/read-all` — marks all my unread notifications as read. */
export async function markAllNotificationsRead(): Promise<ReadAllResponse> {
  const res = await api.post('/notifications/read-all');
  return ReadAllResponseSchema.parse(res.data);
}
