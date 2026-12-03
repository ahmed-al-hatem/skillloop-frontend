import { useEffect, useState } from 'react';

export type UseDiscardGuardOptions = {
  /** The form has unsaved changes. */
  isDirty: boolean;
  /** A save is running: closing is ignored. */
  isBusy?: boolean;
  /** Actually close the modal. */
  onClose: () => void;
};

export type DiscardGuard = {
  /** Wire to the modal's `onOpenChange(false)` and its Cancel button. */
  requestClose: () => void;
  /** Whether the «تجاهل التغييرات؟» confirm is showing. */
  confirmOpen: boolean;
  setConfirmOpen: (open: boolean) => void;
  /** Close without saving (the confirm's action). */
  discard: () => void;
};

/**
 * Guards closing a modal that holds a form: clean forms close at once, dirty ones ask first
 * (`DiscardChangesDialog`). While dirty, a reload or tab close shows the browser's own warning.
 * Mount it in the component that is rendered only while the modal is open.
 */
export function useDiscardGuard({
  isDirty,
  isBusy = false,
  onClose,
}: UseDiscardGuardOptions): DiscardGuard {
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    if (!isDirty) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      // Older browsers need a return value to show the prompt.
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [isDirty]);

  return {
    requestClose: () => {
      if (isBusy) return;
      if (isDirty) setConfirmOpen(true);
      else onClose();
    },
    confirmOpen,
    setConfirmOpen,
    discard: () => {
      setConfirmOpen(false);
      onClose();
    },
  };
}
