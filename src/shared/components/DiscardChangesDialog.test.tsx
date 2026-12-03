import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DiscardChangesDialog } from './DiscardChangesDialog';

function setup() {
  const onOpenChange = vi.fn();
  const onDiscard = vi.fn();
  render(<DiscardChangesDialog open onOpenChange={onOpenChange} onDiscard={onDiscard} />);
  return { onOpenChange, onDiscard, user: userEvent.setup() };
}

describe('DiscardChangesDialog', () => {
  it('uses the discard wording and puts focus on "keep editing"', () => {
    setup();
    expect(screen.getByRole('alertdialog', { name: 'تجاهل التغييرات؟' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'متابعة التعديل' })).toHaveFocus();
    expect(screen.getByRole('button', { name: 'تجاهل التغييرات' })).toBeInTheDocument();
  });

  it('keep editing closes only the confirm', async () => {
    const { user, onDiscard, onOpenChange } = setup();
    await user.click(screen.getByRole('button', { name: 'متابعة التعديل' }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(onDiscard).not.toHaveBeenCalled();
  });

  it('discard runs onDiscard', async () => {
    const { user, onDiscard } = setup();
    await user.click(screen.getByRole('button', { name: 'تجاهل التغييرات' }));
    await waitFor(() => expect(onDiscard).toHaveBeenCalledOnce());
  });
});
