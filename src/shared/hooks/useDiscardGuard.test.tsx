import { renderHook, act } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useDiscardGuard, type UseDiscardGuardOptions } from './useDiscardGuard';

function setup(options: Partial<UseDiscardGuardOptions> = {}) {
  const onClose = vi.fn();
  const hook = renderHook((props: Partial<UseDiscardGuardOptions>) =>
    useDiscardGuard({ isDirty: false, onClose, ...options, ...props }),
  );
  return { onClose, ...hook };
}

function fireBeforeUnload() {
  const event = new Event('beforeunload', { cancelable: true });
  window.dispatchEvent(event);
  return event;
}

describe('useDiscardGuard', () => {
  it('closes at once when the form is clean', () => {
    const { result, onClose } = setup();
    act(() => result.current.requestClose());
    expect(onClose).toHaveBeenCalledOnce();
    expect(result.current.confirmOpen).toBe(false);
  });

  it('asks first when the form is dirty', () => {
    const { result, onClose } = setup({ isDirty: true });
    act(() => result.current.requestClose());
    expect(onClose).not.toHaveBeenCalled();
    expect(result.current.confirmOpen).toBe(true);
  });

  it('ignores close requests while busy, dirty or not', () => {
    const clean = setup({ isBusy: true });
    act(() => clean.result.current.requestClose());
    expect(clean.onClose).not.toHaveBeenCalled();
    expect(clean.result.current.confirmOpen).toBe(false);

    const dirty = setup({ isBusy: true, isDirty: true });
    act(() => dirty.result.current.requestClose());
    expect(dirty.onClose).not.toHaveBeenCalled();
    expect(dirty.result.current.confirmOpen).toBe(false);
  });

  it('discard closes the confirm and the modal', () => {
    const { result, onClose } = setup({ isDirty: true });
    act(() => result.current.requestClose());
    act(() => result.current.discard());
    expect(result.current.confirmOpen).toBe(false);
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('lets the user dismiss the confirm and keep editing', () => {
    const { result, onClose } = setup({ isDirty: true });
    act(() => result.current.requestClose());
    act(() => result.current.setConfirmOpen(false));
    expect(result.current.confirmOpen).toBe(false);
    expect(onClose).not.toHaveBeenCalled();
  });

  it('blocks beforeunload only while dirty', () => {
    const { rerender } = setup({ isDirty: false });
    expect(fireBeforeUnload().defaultPrevented).toBe(false);

    rerender({ isDirty: true });
    expect(fireBeforeUnload().defaultPrevented).toBe(true);

    rerender({ isDirty: false });
    expect(fireBeforeUnload().defaultPrevented).toBe(false);
  });

  it('removes the beforeunload listener on unmount', () => {
    const { unmount } = setup({ isDirty: true });
    unmount();
    expect(fireBeforeUnload().defaultPrevented).toBe(false);
  });
});
