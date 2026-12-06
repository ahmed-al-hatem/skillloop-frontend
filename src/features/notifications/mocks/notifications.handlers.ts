import { http, HttpResponse } from 'msw';
import { env } from '@/config/env';
import { apiError, withScenario } from '@/mocks/utils';
import { peopleById } from '@/mocks/people';
import { userIdFromRequest } from './userId';
import type { Notification } from '../schemas/notification.schema';
import { seedNotifications } from './notifications.data';

/** In memory, per member: marking read lasts until the page reloads. */
const store = new Map<string, Notification[]>();

function mine(userId: string) {
  let list = store.get(userId);
  if (!list) {
    list = seedNotifications(peopleById.get(userId)?.admin ?? false);
    store.set(userId, list);
  }
  return list;
}

/** Puts a new notification on top of a member's list, as if the backend just sent it. */
export function pushMockNotification(userId: string, notification: Notification) {
  mine(userId).unshift(notification);
}

const unread = (list: Notification[]) => list.filter((n) => n.readAt === null);

/** Newest first, with the same tie-breaker as the API. */
const newestFirst = (a: Notification, b: Notification) =>
  b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id);

export const notificationsHandlers = [
  http.get(`${env.API_URL}/notifications/unread-count`, async ({ request }) => {
    const { response, empty } = await withScenario(request);
    if (response) return response;
    const userId = userIdFromRequest(request);
    if (!userId) return apiError('UNAUTHENTICATED', 401);
    return HttpResponse.json({ unreadCount: empty ? 0 : unread(mine(userId)).length });
  }),

  http.get(`${env.API_URL}/notifications`, async ({ request }) => {
    const { response, empty } = await withScenario(request);
    if (response) return response;
    const userId = userIdFromRequest(request);
    if (!userId) return apiError('UNAUTHENTICATED', 401);

    const params = new URL(request.url).searchParams;
    const status = params.get('status') ?? 'all';
    if (status !== 'all' && status !== 'unread')
      return apiError('VALIDATION_ERROR', 400, [{ field: 'status', message: 'قيمة غير صالحة' }]);
    const unknown = [...params.keys()].find((key) => !['status', 'page', 'pageSize'].includes(key));
    if (unknown)
      return apiError('VALIDATION_ERROR', 400, [{ field: unknown, message: 'قيمة غير صالحة' }]);
    const page = Number(params.get('page') ?? 1);
    const pageSize = Number(params.get('pageSize') ?? 20);
    if (!Number.isInteger(page) || page < 1)
      return apiError('VALIDATION_ERROR', 400, [{ field: 'page', message: 'قيمة غير صالحة' }]);
    if (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > 50)
      return apiError('VALIDATION_ERROR', 400, [{ field: 'pageSize', message: 'قيمة غير صالحة' }]);

    const all = empty ? [] : mine(userId);
    const items = (status === 'unread' ? unread(all) : all).toSorted(newestFirst);
    const offset = (page - 1) * pageSize;
    return HttpResponse.json({
      data: items.slice(offset, offset + pageSize),
      meta: { page, pageSize, total: items.length },
      unreadCount: unread(all).length,
    });
  }),

  http.post(`${env.API_URL}/notifications/read-all`, async ({ request }) => {
    const { response } = await withScenario(request);
    if (response) return response;
    const userId = userIdFromRequest(request);
    if (!userId) return apiError('UNAUTHENTICATED', 401);

    const now = new Date().toISOString();
    const updated = unread(mine(userId));
    for (const n of updated) n.readAt = now;
    return HttpResponse.json({ updated: updated.length });
  }),

  http.post(`${env.API_URL}/notifications/:id/read`, async ({ request, params }) => {
    const { response } = await withScenario(request);
    if (response) return response;
    const userId = userIdFromRequest(request);
    if (!userId) return apiError('UNAUTHENTICATED', 401);

    const owner = [...store.entries()].find(([, list]) => list.some((n) => n.id === params.id));
    if (!owner) return apiError('NOT_FOUND', 404);
    if (owner[0] !== userId) return apiError('FORBIDDEN', 403);
    const notification = owner[1].find((n) => n.id === params.id);
    if (!notification) return apiError('NOT_FOUND', 404);
    // Idempotent: reading again keeps the first `readAt`.
    notification.readAt ??= new Date().toISOString();
    return HttpResponse.json(notification);
  }),
];
