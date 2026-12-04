import { describe, expect, it } from 'vitest';
import { bookingCallout } from './bookingCallout';

const now = Date.parse('2026-12-05T12:00:00Z');
const base = {
  status: 'PENDING' as const,
  myRole: 'RECEIVER' as const,
  serviceType: 'DELIVERABLE' as const,
  otherParty: { fullName: 'ريم خليل' } as Parameters<typeof bookingCallout>[0]['otherParty'],
  createdAt: '2026-12-04T12:00:00Z',
  expiresAt: '2026-12-06T12:00:00Z',
  autoCompleteAt: null,
  dueAt: null,
  scheduledAt: null,
  disputeId: null,
};

describe('bookingCallout', () => {
  it('pending: who has to reply, hours left and the share of the window left', () => {
    const c = bookingCallout(base, now);
    expect(c?.title).toBe('ريم لم يرد بعد');
    expect(c?.text).toContain('يتبقى 24 ساعة');
    expect(c?.remaining).toBeCloseTo(0.5);
    expect(bookingCallout({ ...base, myRole: 'PROVIDER' }, now)?.title).toBe('طلب جديد من ريم');
  });

  it('delivered: lime for the receiver, a wait note for the provider', () => {
    const delivered = {
      ...base,
      status: 'DELIVERED' as const,
      autoCompleteAt: '2026-12-08T12:00:00Z',
    };
    expect(bookingCallout(delivered, now)).toMatchObject({ tone: 'lime', title: 'سلّم ريم العمل!' });
    expect(bookingCallout({ ...delivered, myRole: 'PROVIDER' }, now)).toMatchObject({
      tone: 'accent',
      title: 'بانتظار تأكيد ريم',
    });
  });

  it('accepted session without a time asks the provider to set it', () => {
    const c = bookingCallout(
      { ...base, status: 'ACCEPTED', serviceType: 'SESSION', myRole: 'PROVIDER' },
      now,
    );
    expect(c?.title).toBe('دورك الآن: حدّد الموعد');
  });

  it('nothing for closed bookings or disputes that have a page', () => {
    expect(bookingCallout({ ...base, status: 'COMPLETED' }, now)).toBeNull();
    expect(bookingCallout({ ...base, status: 'DISPUTED', disputeId: 'd1' }, now)).toBeNull();
  });
});
