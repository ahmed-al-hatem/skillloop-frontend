import { useEffect, useRef } from 'react';
import { useBlocker } from 'react-router';

export type UnsavedChangesPrompt = {
  /** `true` while an in-app navigation waits for the user's answer. Show a confirm then. */
  isBlocked: boolean;
  /** Leave anyway (the changes are lost). */
  proceed: () => void;
  /** Stay on the page. */
  stay: () => void;
};

/**
 * Guards unsaved form changes while `when` is `true`: in-app navigation to another path is held
 * (React Router's blocker) until `proceed` or `stay`, and reload / tab close shows the browser's
 * own warning (`beforeunload`). Hash and search changes on the same path pass through.
 *
 * ```tsx
 * const prompt = useUnsavedChangesPrompt(isDirty);
 * <ConfirmDialog open={prompt.isBlocked} onOpenChange={(o) => !o && prompt.stay()}
 *   onConfirm={prompt.proceed} … />
 * ```
 */
export function useUnsavedChangesPrompt(when: boolean): UnsavedChangesPrompt {
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      when && currentLocation.pathname !== nextLocation.pathname,
  );

  // A dialog usually calls "close" (→ `stay`) right after "confirm" (→ `proceed`): ignore it.
  const leaving = useRef(false);
  useEffect(() => {
    if (blocker.state === 'blocked') leaving.current = false;
  }, [blocker.state]);

  useEffect(() => {
    if (!when) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      // Older browsers need a return value to show the prompt.
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [when]);

  // The form became clean while a navigation was held (e.g. saved): let it go.
  useEffect(() => {
    if (blocker.state === 'blocked' && !when) blocker.proceed();
  }, [blocker, when]);

  return {
    isBlocked: blocker.state === 'blocked',
    proceed: () => {
      leaving.current = true;
      blocker.proceed?.();
    },
    stay: () => {
      if (!leaving.current) blocker.reset?.();
    },
  };
}
