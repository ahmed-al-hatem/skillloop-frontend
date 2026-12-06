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

type Position = Pick<Notification, 'createdAt' | 'id'>;

/** Newest first; `id` breaks ties, so every row has one fixed place in the order. */
const newestFirst = (a: Position, b: Position) =>
  b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id);

/** Opaque to the frontend, like the backend's: the last row's `createdAt` and `id`. */
const encodeCursor = (n: Notification) => btoa(`${n.createdAt}|${n.id}`);

function decodeCursor(cursor: string): Position | null {
  try {
    const [createdAt, id] = atob(cursor).split('|');
    return createdAt && id && !Number.isNaN(Date.parse(createdAt)) ? { createdAt, id } : null;
  } catch {
    return null;
  }
}

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 50;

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

    const params = new URL(request.url).searchParams;
    const status = params.get('status') ?? 'all';
    if (status !== 'all' && status !== 'unread')
      return apiError('VALIDATION_ERROR', 400, [{ field: 'status', message: 'قيمة غير صالحة' }]);
    const limit = Number(params.get('limit') ?? DEFAULT_LIMIT);
    if (!Number.isInteger(limit) || limit < 1 || limit > MAX_LIMIT)
      return apiError('VALIDATION_ERROR', 400, [{ field: 'limit', message: 'قيمة غير صالحة' }]);
    const cursorParam = params.get('cursor');
    const cursor = cursorParam ? decodeCursor(cursorParam) : null;
    if (cursorParam && !cursor)
      return apiError('VALIDATION_ERROR', 400, [{ field: 'cursor', message: 'قيمة غير صالحة' }]);

    const all = empty ? [] : mine(userId);
    const items = (status === 'unread' ? unread(all) : all)
      .toSorted(newestFirst)
      // Keyset: only rows older than the cursor's row. Rows added since don't shift this page.
      .filter((n) => !cursor || newestFirst(n, cursor) > 0);
    const data = items.slice(0, limit);
    const nextCursor = items.length > limit ? encodeCursor(data[data.length - 1]) : null;
    return HttpResponse.json({ data, nextCursor, unreadCount: unread(all).length });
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
