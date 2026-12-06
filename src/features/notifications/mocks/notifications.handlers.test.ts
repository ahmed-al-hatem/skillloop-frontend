import { getResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { env } from '@/config/env';
import { NotificationsPageSchema, type Notification } from '../schemas/notification.schema';
import { notificationsHandlers, pushMockNotification } from './notifications.handlers';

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

describe('GET /notifications (mock, cursor pages)', () => {
  it('walks every notification once, newest first, then ends with a null cursor', async () => {
    const userId = 'cursor-walk';
    const seen: Notification[] = [];
    let cursor: string | null = null;
    do {
      const next = await page(
        userId,
        `limit=4${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`,
      );
      expect(next.data.length).toBeLessThanOrEqual(4);
      seen.push(...next.data);
      cursor = next.nextCursor;
    } while (cursor);

    const ids = seen.map((n) => n.id);
    expect(new Set(ids).size).toBe(ids.length);
    const all = await page(userId, 'limit=50');
    expect(ids).toEqual(all.data.map((n) => n.id));
    expect(all.nextCursor).toBeNull();
  });

  it('keeps the next page where it was when a new notification arrives on top', async () => {
    const userId = 'cursor-insert';
    const first = await page(userId, 'limit=5');
    const expected = await page(
      userId,
      `limit=5&cursor=${encodeURIComponent(first.nextCursor ?? '')}`,
    );

    // A newer row arrives before «عرض المزيد»: with page numbers, page 2 would repeat a row.
    pushMockNotification(userId, {
      ...first.data[0],
      id: 'arrived-later',
      readAt: null,
      createdAt: new Date(Date.now() + 1000).toISOString(),
    });
    expect((await page(userId, 'limit=1')).data[0]?.id).toBe('arrived-later');

    const second = await page(
      userId,
      `limit=5&cursor=${encodeURIComponent(first.nextCursor ?? '')}`,
    );
    expect(second.data.map((n) => n.id)).toEqual(expected.data.map((n) => n.id));
  });

  it('rejects a cursor it did not issue, and a limit over 50', async () => {
    const bad = await list('cursor-bad', 'cursor=not-a-cursor');
    expect(bad.status).toBe(400);
    const tooMany = await list('cursor-bad', 'limit=51');
    expect(tooMany.status).toBe(400);
  });
});
