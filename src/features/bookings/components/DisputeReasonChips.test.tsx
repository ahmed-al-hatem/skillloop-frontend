import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DisputeReasonChips } from './DisputeReasonChips';

describe('DisputeReasonChips', () => {
  it('lists the 5 reasons as radios and sends the picked one', async () => {
    const onChange = vi.fn();
    render(
      <>
        <span id="lbl">سبب النزاع</span>
        <DisputeReasonChips
          name="reason"
          labelId="lbl"
          value="POOR_QUALITY"
          onChange={onChange}
          onBlur={vi.fn()}
        />
      </>,
    );
    expect(screen.getByRole('radiogroup', { name: 'سبب النزاع' })).toBeInTheDocument();
    expect(screen.getAllByRole('radio')).toHaveLength(5);
    expect(screen.getByRole('radio', { name: 'الجودة أقل من المتوقع' })).toBeChecked();
    await userEvent.setup().click(screen.getByRole('radio', { name: 'لم يُسلَّم العمل' }));
    expect(onChange).toHaveBeenCalledWith('NOT_DELIVERED');
  });
});
