import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { BookingCounts } from '../api/bookings.queries';
import { BookingStatusFilter } from './BookingStatusFilter';

const counts = { total: 8, PENDING: 1, DISPUTED: 1 } as BookingCounts;

describe('BookingStatusFilter', () => {
  it('shows «الكل» and the 8 statuses, the selected one pressed', () => {
    render(<BookingStatusFilter value="PENDING" onChange={vi.fn()} counts={counts} />);
    const chips = screen.getAllByRole('button');
    expect(chips).toHaveLength(9);
    expect(screen.getByRole('button', { name: /بانتظار الرد/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('button', { name: /الكل/ })).toHaveAttribute('aria-pressed', 'false');
  });

  it('sends the status, or null for «الكل»', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<BookingStatusFilter value="PENDING" onChange={onChange} counts={counts} />);
    await user.click(screen.getByRole('button', { name: /قيد النزاع/ }));
    await user.click(screen.getByRole('button', { name: /الكل/ }));
    expect(onChange.mock.calls).toEqual([['DISPUTED'], [null]]);
  });
});
