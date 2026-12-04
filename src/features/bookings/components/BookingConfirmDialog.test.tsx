import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { confirmCopy, type ActionTarget } from '../lib/bookingActions';
import { BookingConfirmDialog } from './BookingConfirmDialog';

const booking: ActionTarget = {
  id: 'b1',
  serviceId: 's1',
  serviceTitle: 'تصميم شعار',
  serviceType: 'DELIVERABLE',
  pricePoints: 150,
  myRole: 'PROVIDER',
  otherParty: {
    id: 'u1',
    fullName: 'دانا سمير',
    photoUrl: null,
    ratingAvg: 0,
    ratingCount: 0,
  } as ActionTarget['otherParty'],
};

function setup(onConfirm: () => Promise<unknown>) {
  const onOpenChange = vi.fn();
  const copy = confirmCopy('DECLINE', booking);
  render(
    <BookingConfirmDialog
      onOpenChange={onOpenChange}
      icon={copy.icon}
      title={copy.title}
      lead={copy.lead}
      facts={copy.facts}
      confirmLabel={copy.confirmLabel}
      risk={copy.risk}
      onConfirm={onConfirm}
    />,
  );
  return { onOpenChange, user: userEvent.setup() };
}

describe('BookingConfirmDialog', () => {
  it('shows the decline copy as an alert dialog, focus on «رجوع»', () => {
    setup(() => Promise.resolve());
    const dialog = screen.getByRole('alertdialog', { name: 'ترفض طلب دانا سمير؟' });
    expect(dialog).toHaveTextContent('تعود 150 نقطة إلى رصيد دانا سمير المتاح.');
    expect(dialog).toHaveTextContent('لا يمكن التراجع عن الرفض بعد تأكيده.');
    expect(screen.getByRole('button', { name: 'رجوع' })).toHaveFocus();
  });

  it('closes when the action succeeds', async () => {
    const onConfirm = vi.fn(() => Promise.resolve());
    const { onOpenChange, user } = setup(onConfirm);
    await user.click(screen.getByRole('button', { name: 'نعم، ارفض الطلب' }));
    expect(onConfirm).toHaveBeenCalledOnce();
    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false));
  });

  it('stays open for a retry when the action fails', async () => {
    const { onOpenChange, user } = setup(() => Promise.reject(new Error('failed')));
    await user.click(screen.getByRole('button', { name: 'نعم، ارفض الطلب' }));
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'نعم، ارفض الطلب' })).toBeEnabled(),
    );
    expect(onOpenChange).not.toHaveBeenCalled();
  });
});

describe('confirmCopy', () => {
  it('words the cancel for each side', () => {
    expect(confirmCopy('CANCEL', booking).confirmLabel).toBe('نعم، ألغِ الحجز');
    expect(confirmCopy('CANCEL', { ...booking, myRole: 'RECEIVER' }).title).toBe('تلغي طلبك؟');
  });

  it('shows the points moving on confirm', () => {
    const copy = confirmCopy('CONFIRM', { ...booking, myRole: 'RECEIVER' });
    expect(copy.visual).toBe('transfer');
    expect(copy.done).toEqual(['اكتمل الحجز', 'انتقلت النقاط إلى دانا سمير. يمكنك تقييمه الآن.']);
  });
});
