import { useEffect } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useToast } from '@/shared/hooks/useToast';
import { TOAST_ACTION_DURATION_MS, TOAST_DURATION_MS, TOAST_LIMIT } from '@/shared/lib/toast';
import type { ToastApi } from '@/shared/lib/toast';
import { ToastProvider } from './ToastProvider';

const holder: { api: ToastApi | null } = { api: null };
const api: ToastApi = new Proxy({} as ToastApi, {
  get: (_target, key: keyof ToastApi) => holder.api![key],
});

function Grab() {
  const toast = useToast();
  useEffect(() => {
    holder.api = toast;
  }, [toast]);
  return null;
}

function setup() {
  render(
    <ToastProvider>
      <Grab />
    </ToastProvider>,
  );
}

const cards = () => screen.getAllByRole('listitem');

describe('ToastProvider', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows a toast with its title and description', () => {
    setup();
    act(() => {
      api.success('تم الحفظ', { description: 'تفاصيل' });
    });
    expect(cards()).toHaveLength(1);
    expect(screen.getByText('تفاصيل')).toBeInTheDocument();
  });

  it('replaces a toast with the same variant and title instead of stacking', () => {
    setup();
    act(() => {
      api.success('تم الحفظ');
      api.success('تم الحفظ');
    });
    expect(cards()).toHaveLength(1);
  });

  it('keeps toasts that share a title but differ in variant', () => {
    setup();
    act(() => {
      api.success('تم');
      api.error('تم');
    });
    expect(cards()).toHaveLength(2);
  });

  it('restarts the timer of a deduplicated toast', () => {
    setup();
    act(() => {
      api.info('مرحبا');
    });
    act(() => {
      vi.advanceTimersByTime(TOAST_DURATION_MS - 500);
    });
    act(() => {
      api.info('مرحبا');
    });
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(cards()).toHaveLength(1);
    act(() => {
      vi.advanceTimersByTime(TOAST_DURATION_MS);
    });
    expect(screen.queryAllByRole('listitem')).toHaveLength(0);
  });

  it(`keeps at most ${TOAST_LIMIT} toasts, dropping the oldest`, () => {
    setup();
    act(() => {
      api.info('1');
      api.info('2');
      api.info('3');
      api.info('4');
    });
    expect(cards()).toHaveLength(TOAST_LIMIT);
    expect(screen.queryByText('1', { selector: 'li p' })).not.toBeInTheDocument();
    expect(screen.getByText('4', { selector: 'li p' })).toBeInTheDocument();
  });

  it('auto-dismisses after 4500 ms', () => {
    setup();
    act(() => {
      api.info('عادي');
    });
    act(() => {
      vi.advanceTimersByTime(TOAST_DURATION_MS - 1);
    });
    expect(cards()).toHaveLength(1);
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.queryAllByRole('listitem')).toHaveLength(0);
  });

  it('keeps a toast with an action for 7000 ms', () => {
    setup();
    act(() => {
      api.success('تم الحذف', { action: { label: 'تراجع', onClick: vi.fn() } });
    });
    act(() => {
      vi.advanceTimersByTime(TOAST_DURATION_MS + 100);
    });
    expect(cards()).toHaveLength(1);
    act(() => {
      vi.advanceTimersByTime(TOAST_ACTION_DURATION_MS - TOAST_DURATION_MS);
    });
    expect(screen.queryAllByRole('listitem')).toHaveLength(0);
  });

  it('honours a custom duration', () => {
    setup();
    act(() => {
      api.info('سريع', { duration: 1000 });
    });
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.queryAllByRole('listitem')).toHaveLength(0);
  });

  it('pauses while hovered and resumes with the time that was left', () => {
    setup();
    act(() => {
      api.info('معلّق');
    });
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    fireEvent.mouseEnter(cards()[0]);
    act(() => {
      vi.advanceTimersByTime(60_000);
    });
    expect(cards()).toHaveLength(1);

    fireEvent.mouseLeave(cards()[0]);
    act(() => {
      vi.advanceTimersByTime(TOAST_DURATION_MS - 3000 - 1);
    });
    expect(cards()).toHaveLength(1);
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.queryAllByRole('listitem')).toHaveLength(0);
  });

  it('pauses while focus is inside the toast', () => {
    setup();
    act(() => {
      api.info('تركيز');
    });
    fireEvent.focus(screen.getByRole('button', { name: 'إغلاق' }));
    act(() => {
      vi.advanceTimersByTime(60_000);
    });
    expect(cards()).toHaveLength(1);
  });

  it('runs the action and closes the toast', () => {
    setup();
    const onClick = vi.fn();
    act(() => {
      api.success('تم', { action: { label: 'تراجع', onClick } });
    });
    fireEvent.click(screen.getByRole('button', { name: 'تراجع' }));
    expect(onClick).toHaveBeenCalledOnce();
    expect(screen.queryAllByRole('listitem')).toHaveLength(0);
  });

  it('closes with the close button', () => {
    setup();
    act(() => {
      api.info('إغلاق');
    });
    fireEvent.click(screen.getByRole('button', { name: 'إغلاق' }));
    expect(screen.queryAllByRole('listitem')).toHaveLength(0);
  });

  it('announces errors assertively and the rest politely', () => {
    setup();
    act(() => {
      api.error('فشل');
      api.success('نجح');
    });
    const assertive = document.querySelector('[aria-live="assertive"]');
    const polite = document.querySelector('[aria-live="polite"]');
    expect(assertive).toHaveTextContent('فشل');
    expect(polite).toHaveTextContent('نجح');
  });
});
