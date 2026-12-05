import { http, HttpResponse } from 'msw';
import { env } from '@/config/env';
import { apiError, paginate, withScenario } from '@/mocks/utils';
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

const unread = (list: Notification[]) => list.filter((n) => n.readAt === null);

/** Shapes from the notifications plan §3.5 (contract 1.4.6, not in openapi.yaml yet). */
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

    const status = new URL(request.url).searchParams.get('status') ?? 'all';
    if (status !== 'all' && status !== 'unread')
      return apiError('VALIDATION_ERROR', 400, [{ field: 'status', message: 'قيمة غير صالحة' }]);

    const all = empty ? [] : mine(userId);
    const items = status === 'unread' ? unread(all) : all;
    return HttpResponse.json({ ...paginate(items, request.url), unreadCount: unread(all).length });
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
