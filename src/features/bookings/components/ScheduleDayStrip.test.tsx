import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ScheduleDayStrip } from './ScheduleDayStrip';

describe('ScheduleDayStrip', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true, now: new Date(2026, 11, 5, 9, 0) });
  });
  afterEach(() => vi.useRealTimers());

  it('shows 5 days from today and keeps the time when a day is picked', async () => {
    const onPick = vi.fn();
    render(<ScheduleDayStrip value="2026-12-05T20:30" onPick={onPick} controls="f" />);
    const days = screen.getAllByRole('button');
    expect(days).toHaveLength(5);
    expect(days[0]).toHaveAttribute('aria-pressed', 'true');
    await userEvent.setup().click(days[2]!);
    expect(onPick).toHaveBeenCalledWith('2026-12-07T20:30');
  });

  it('uses 18:00 when the field is empty', async () => {
    const onPick = vi.fn();
    render(<ScheduleDayStrip value="" onPick={onPick} controls="f" />);
    await userEvent.setup().click(screen.getAllByRole('button')[1]!);
    expect(onPick).toHaveBeenCalledWith('2026-12-06T18:00');
  });
});
