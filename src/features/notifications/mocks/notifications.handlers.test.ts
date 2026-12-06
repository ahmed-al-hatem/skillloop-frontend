import { getResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { env } from '@/config/env';
import { NotificationsPageSchema } from '../schemas/notification.schema';
import { notificationsHandlers } from './notifications.handlers';

const auth = (userId: string) => ({
  Authorization: `Bearer mock-access.${userId}.${Date.now() + 60_000}`,
});

async function list(userId: string, query: string) {
  const request = new Request(`${env.API_URL}/notifications?${query}`, { headers: auth(userId) });
  const response = await getResponse(notificationsHandlers, request);
  if (!response) throw new Error('no mock handled the request');
  return { status: response.status, body: (await response.json()) as unknown };
}

async function page(userId: string, query: string) {
  const { status, body } = await list(userId, query);
  expect(status).toBe(200);
  return NotificationsPageSchema.parse(body);
}

describe('GET /notifications (mock, numbered pages)', () => {
  it('matches the API metadata and returns the next set of rows', async () => {
    const userId = 'notification-pages';
    const all = await page(userId, 'pageSize=50');
    const first = await page(userId, 'page=1&pageSize=4');
    const second = await page(userId, 'page=2&pageSize=4');
    expect(first.meta).toEqual({ page: 1, pageSize: 4, total: all.data.length });
    expect(second.meta).toEqual({ ...first.meta, page: 2 });
    expect(second.data.length).toBeGreaterThan(0);
    expect([...first.data, ...second.data]).toEqual(all.data.slice(0, 8));
    expect(second.unreadCount).toBe(first.unreadCount);
  });

  it('filters unread rows without changing the overall unread count', async () => {
    const userId = 'notification-unread';
    const all = await page(userId, 'pageSize=50');
    const result = await page(userId, 'status=unread&page=1&pageSize=50');
    expect(result.data).toEqual(all.data.filter(({ readAt }) => readAt === null));
    expect(result.meta.total).toBe(all.unreadCount);
    expect(result.unreadCount).toBe(all.unreadCount);
  });

  it.each(['limit=20', 'cursor=old-cursor', 'page=0', 'pageSize=51'])(
    'rejects invalid query %s',
    async (query) => {
      expect((await list('notifications-invalid-query', query)).status).toBe(400);
    },
  );
});
