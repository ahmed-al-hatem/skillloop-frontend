import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { IdFilter } from './IdFilter';

it('applies a valid identifier and clears the filter when the field is empty', async () => {
  const user = userEvent.setup();
  const onApply = vi.fn();
  render(<IdFilter label="معرّف العضو" onApply={onApply} />);
  const input = screen.getByRole('textbox', { name: 'معرّف العضو' });
  const id = '321ada6f-ed92-4e5a-9b88-b6aacffd4810';

  await user.type(input, 'invalid{Enter}');
  expect(input).toHaveAttribute('aria-invalid', 'true');
  expect(onApply).not.toHaveBeenCalled();

  await user.clear(input);
  await user.type(input, ` ${id} {Enter}`);
  expect(input).not.toHaveAttribute('aria-invalid');
  expect(onApply).toHaveBeenLastCalledWith(id);

  await user.clear(input);
  await user.click(screen.getByRole('button', { name: 'تطبيق فلتر معرّف العضو' }));
  expect(onApply).toHaveBeenLastCalledWith(undefined);
});
