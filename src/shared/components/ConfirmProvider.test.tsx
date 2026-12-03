import { useEffect } from 'react';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { useConfirm } from '@/shared/hooks/useConfirm';
import type { ConfirmFn } from '@/shared/lib/confirm';
import { ConfirmProvider } from './ConfirmProvider';

const holder: { fn: ConfirmFn | null } = { fn: null };
const confirm: ConfirmFn = (options) => holder.fn!(options);

function Grab() {
  const fn = useConfirm();
  useEffect(() => {
    holder.fn = fn;
  }, [fn]);
  return null;
}

function setup() {
  render(
    <ConfirmProvider>
      <Grab />
    </ConfirmProvider>,
  );
  return userEvent.setup();
}

const base = { risk: 'medium', confirmLabel: 'نعم' } as const;

describe('ConfirmProvider / useConfirm', () => {
  it('resolves true when the user confirms', async () => {
    const user = setup();
    let result!: Promise<boolean>;
    act(() => {
      result = confirm({ ...base, title: 'سؤال' });
    });
    await user.click(await screen.findByRole('button', { name: 'نعم' }));
    await expect(result).resolves.toBe(true);
    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());
  });

  it('resolves false when the user cancels', async () => {
    const user = setup();
    let result!: Promise<boolean>;
    act(() => {
      result = confirm({ ...base, title: 'سؤال' });
    });
    await user.click(await screen.findByRole('button', { name: 'إلغاء' }));
    await expect(result).resolves.toBe(false);
  });

  it('resolves false on Escape', async () => {
    const user = setup();
    let result!: Promise<boolean>;
    act(() => {
      result = confirm({ ...base, title: 'سؤال' });
    });
    await screen.findByRole('alertdialog');
    await user.keyboard('{Escape}');
    await expect(result).resolves.toBe(false);
  });

  it('runs onConfirm before resolving true', async () => {
    const user = setup();
    const onConfirm = vi.fn(() => Promise.resolve());
    let result!: Promise<boolean>;
    act(() => {
      result = confirm({ ...base, title: 'سؤال', onConfirm });
    });
    await user.click(await screen.findByRole('button', { name: 'نعم' }));
    await expect(result).resolves.toBe(true);
    expect(onConfirm).toHaveBeenCalledOnce();
  });

  it('stays open and unresolved when onConfirm rejects', async () => {
    const user = setup();
    const onConfirm = vi.fn(() => Promise.reject(new Error('fail')));
    const settled = vi.fn();
    act(() => {
      void confirm({ ...base, title: 'سؤال', onConfirm }).then(settled);
    });
    await user.click(await screen.findByRole('button', { name: 'نعم' }));
    await waitFor(() => expect(onConfirm).toHaveBeenCalled());
    expect(screen.getByRole('alertdialog')).toBeInTheDocument();
    expect(settled).not.toHaveBeenCalled();
  });

  it('resolves the first call false when a second one opens', async () => {
    const user = setup();
    let first!: Promise<boolean>;
    let second!: Promise<boolean>;
    act(() => {
      first = confirm({ ...base, title: 'الأول' });
    });
    await screen.findByRole('alertdialog', { name: 'الأول' });
    act(() => {
      second = confirm({ ...base, title: 'الثاني' });
    });
    await expect(first).resolves.toBe(false);
    await screen.findByRole('alertdialog', { name: 'الثاني' });

    await user.click(screen.getByRole('button', { name: 'نعم' }));
    await expect(second).resolves.toBe(true);
  });

  it('throws when used outside the provider', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => render(<Grab />)).toThrow(/ConfirmProvider/);
    spy.mockRestore();
  });
});
