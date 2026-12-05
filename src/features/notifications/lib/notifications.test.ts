import { describe, expect, it } from 'vitest';
import { ROUTES } from '@/shared/constants/routes';
import { NOTIFICATION_TYPES } from '../schemas/notification.schema';
import { groupNotificationsByDay, notificationDay, notificationTime } from './notificationDates';
import { notificationHref } from './notificationTarget';
import { NOTIFICATION_BELL_ICON, NOTIFICATION_LOOK, notificationLook } from './notificationTypes';

const ID = '11111111-2222-4333-8444-555555555555';

describe('notificationHref', () => {
  it('opens the booking drawer, the dispute, the payment and the wallet', () => {
    expect(
      notificationHref({ type: 'BOOKING_ACCEPTED', target: { kind: 'BOOKING', id: ID } }),
    ).toBe(ROUTES.booking(ID));
    expect(notificationHref({ type: 'DISPUTE_OPENED', target: { kind: 'DISPUTE', id: ID } })).toBe(
      ROUTES.dispute(ID),
    );
    expect(notificationHref({ type: 'PAYMENT_FAILED', target: { kind: 'PAYMENT', id: ID } })).toBe(
      ROUTES.paymentResult(ID),
    );
    expect(
      notificationHref({ type: 'POINTS_PURCHASED', target: { kind: 'WALLET', id: null } }),
    ).toBe(ROUTES.profileTab('wallet'));
  });

  it('sends the admins’ new-dispute alert to the dashboard', () => {
    expect(notificationHref({ type: 'DISPUTE_QUEUED', target: { kind: 'DISPUTE', id: ID } })).toBe(
      ROUTES.admin.dispute(ID),
    );
  });

  it('has no link without a target, for an unknown kind, or a dispute without id', () => {
    expect(notificationHref({ type: 'BOOKING_ACCEPTED', target: null })).toBeNull();
    expect(notificationHref({ type: 'NEW_THING', target: { kind: 'MOON', id: ID } })).toBeNull();
    expect(
      notificationHref({ type: 'DISPUTE_OPENED', target: { kind: 'DISPUTE', id: null } }),
    ).toBeNull();
  });
});

describe('notificationLook', () => {
  it('has a look for every type of the plan', () => {
    for (const type of NOTIFICATION_TYPES) expect(NOTIFICATION_LOOK[type]).toBeDefined();
  });

  it('falls back to a neutral bell for a type this build does not know', () => {
    expect(notificationLook('SOMETHING_NEW')).toEqual({
      icon: NOTIFICATION_BELL_ICON,
      tone: 'neutral',
    });
  });
});

describe('notification dates', () => {
  // Local time, so the test doesn't depend on the machine's time zone.
  const now = new Date(2026, 11, 5, 15, 0);
  const at = (day: number, hour: number) => new Date(2026, 11, day, hour, 0).toISOString();

  it('splits by the viewer’s local day', () => {
    expect(notificationDay(at(5, 0), now)).toBe('today');
    expect(notificationDay(at(4, 23), now)).toBe('yesterday');
    expect(notificationDay(at(4, 0), now)).toBe('yesterday');
    expect(notificationDay(at(3, 23), now)).toBe('older');
  });

  it('keeps the API order inside each group and drops empty groups', () => {
    const items = [{ createdAt: at(5, 14) }, { createdAt: at(5, 9) }, { createdAt: at(1, 9) }];
    const groups = groupNotificationsByDay(items, now);
    expect(groups.map((g) => g.day)).toEqual(['today', 'older']);
    expect(groups[0]?.items).toEqual([items[0], items[1]]);
  });

  it('shows a relative time today and a date for older rows', () => {
    expect(notificationTime(new Date(2026, 11, 5, 14, 50).toISOString(), now)).toContain('10');
    expect(notificationTime(at(1, 9), now)).toContain('ديسمبر');
    expect(notificationTime(new Date(2025, 10, 30, 9).toISOString(), now)).toContain('2025');
  });
});
