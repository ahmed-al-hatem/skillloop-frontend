import { useEffect, useEffectEvent, type RefObject } from 'react';

/**
 * While `active`, calls `onOutside` when a pointer goes down outside `ref` (e.g. to close an open
 * menu or listbox on a click elsewhere on the page).
 */
export function useOutsidePointerDown(
  ref: RefObject<HTMLElement | null>,
  active: boolean,
  onOutside: () => void,
) {
  const handleOutside = useEffectEvent(onOutside);

  useEffect(() => {
    if (!active) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) handleOutside();
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [active, ref]);
}
