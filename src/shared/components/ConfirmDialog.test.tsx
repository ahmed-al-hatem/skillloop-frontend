import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ConfirmDialog, type ConfirmDialogProps } from './ConfirmDialog';

function setup(props: Partial<ConfirmDialogProps> = {}) {
  const onOpenChange = vi.fn();
  const onConfirm = vi.fn<ConfirmDialogProps['onConfirm']>(() => Promise.resolve());
  render(
    <ConfirmDialog
      open
      onOpenChange={onOpenChange}
      risk="medium"
      title="إلغاء الحجز"
      confirmLabel="نعم، إلغاء"
      pendingLabel="جارٍ الإلغاء…"
      onConfirm={onConfirm}
      {...props}
    />,
  );
  return { onOpenChange, onConfirm, user: userEvent.setup() };
}

/** A promise the test settles by hand, to hold `onConfirm` in its pending state. */
function deferred() {
  let resolve!: () => void;
  let reject!: (error: Error) => void;
  const promise = new Promise<void>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

describe('ConfirmDialog', () => {
  it('focuses Cancel when it opens, never the confirm button', () => {
    setup();
    expect(screen.getByRole('button', { name: 'إلغاء' })).toHaveFocus();
  });

  it('focuses Cancel even when the dialog has a field', () => {
    setup({ reason: { label: 'السبب' } });
    expect(screen.getByRole('button', { name: 'إلغاء' })).toHaveFocus();
  });

  it('shows no reason error when it opens, only after the field is left', async () => {
    const { user } = setup({ risk: 'high', reason: { label: 'السبب', min: 5 } });
    // Let a validation started by an early blur (the bug) settle before checking.
    await act(() => new Promise((resolve) => setTimeout(resolve, 20)));
    expect(screen.queryByText('السبب مطلوب')).not.toBeInTheDocument();
    expect(screen.getByRole('textbox')).not.toHaveAttribute('aria-invalid');

    await user.click(screen.getByRole('textbox'));
    await user.tab();
    expect(await screen.findByText('السبب مطلوب')).toBeInTheDocument();
  });

  it('has the alertdialog role', () => {
    setup();
    expect(screen.getByRole('alertdialog', { name: 'إلغاء الحجز' })).toBeInTheDocument();
  });

  it('shows the missing reason after the first submit', async () => {
    const { user } = setup({ risk: 'high', reason: { label: 'السبب', min: 5 } });
    const confirm = screen.getByRole('button', { name: 'نعم، إلغاء' });
    expect(confirm).toBeEnabled();
    await user.click(confirm);
    expect(await screen.findByText('السبب مطلوب')).toBeInTheDocument();
    await user.type(screen.getByRole('textbox'), 'abcdef');
    await waitFor(() => expect(screen.queryByText('السبب مطلوب')).not.toBeInTheDocument());
  });

  it('keeps confirm disabled until the confirm word matches', async () => {
    const { user } = setup({ risk: 'high', confirmWord: 'أرشفة' });
    const confirm = screen.getByRole('button', { name: 'نعم، إلغاء' });
    expect(confirm).toBeDisabled();

    await user.type(screen.getByRole('textbox'), 'خطأ');
    expect(confirm).toBeDisabled();

    await user.clear(screen.getByRole('textbox'));
    await user.type(screen.getByRole('textbox'), 'أرشفة');
    await waitFor(() => expect(confirm).toBeEnabled());
  });

  it('keeps confirm disabled until the acknowledgement is ticked', async () => {
    const { user } = setup({ risk: 'high', acknowledge: 'أفهم أن القرار نهائي' });
    const confirm = screen.getByRole('button', { name: 'نعم، إلغاء' });
    expect(confirm).toBeDisabled();

    await user.click(screen.getByRole('checkbox'));
    await waitFor(() => expect(confirm).toBeEnabled());
  });

  it('passes the trimmed reason to onConfirm and closes when it resolves', async () => {
    const { user, onConfirm, onOpenChange } = setup({ reason: { label: 'السبب', min: 3 } });
    await user.type(screen.getByRole('textbox'), '  سبب واضح  ');
    const confirm = screen.getByRole('button', { name: 'نعم، إلغاء' });
    await waitFor(() => expect(confirm).toBeEnabled());
    await user.click(confirm);

    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false));
    expect(onConfirm).toHaveBeenCalledWith({ reason: 'سبب واضح' });
  });

  it('shows a spinner and disables both buttons while onConfirm is pending', async () => {
    const work = deferred();
    const { user, onOpenChange } = setup({ onConfirm: () => work.promise });
    await user.click(screen.getByRole('button', { name: 'نعم، إلغاء' }));

    const confirm = await screen.findByRole('button', { name: /جارٍ الإلغاء…/ });
    expect(confirm).toBeDisabled();
    expect(screen.getByRole('status', { name: 'Loading' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'إلغاء' })).toBeDisabled();

    work.resolve();
    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false));
  });

  it('stays open and can retry when onConfirm rejects', async () => {
    const onConfirm = vi
      .fn<ConfirmDialogProps['onConfirm']>()
      .mockRejectedValueOnce(new Error('network'))
      .mockResolvedValueOnce(undefined);
    const { user, onOpenChange } = setup({ onConfirm });

    await user.click(screen.getByRole('button', { name: 'نعم، إلغاء' }));
    await waitFor(() => expect(onConfirm).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(screen.getByRole('button', { name: 'نعم، إلغاء' })).toBeEnabled());
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(screen.getByRole('alertdialog')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'نعم، إلغاء' }));
    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false));
    expect(onConfirm).toHaveBeenCalledTimes(2);
  });

  it('closes on Escape when idle', async () => {
    const { user, onOpenChange } = setup();
    await user.keyboard('{Escape}');
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('ignores Escape while pending', async () => {
    const work = deferred();
    const { user, onOpenChange } = setup({ onConfirm: () => work.promise });
    await user.click(screen.getByRole('button', { name: 'نعم، إلغاء' }));
    await screen.findByRole('button', { name: /جارٍ الإلغاء…/ });

    await user.keyboard('{Escape}');
    expect(onOpenChange).not.toHaveBeenCalled();

    work.resolve();
    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false));
  });

  it('ignores Escape while the isPending prop is set', async () => {
    const { user, onOpenChange } = setup({ isPending: true });
    await user.keyboard('{Escape}');
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it('cancel button closes without confirming', async () => {
    const { user, onConfirm, onOpenChange } = setup();
    await user.click(screen.getByRole('button', { name: 'إلغاء' }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(onConfirm).not.toHaveBeenCalled();
  });
});
