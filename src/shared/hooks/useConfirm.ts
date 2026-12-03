import { useContext } from 'react';
import { ConfirmContext, type ConfirmFn } from '@/shared/lib/confirm';

/**
 * Ask for confirmation without keeping dialog state in the component:
 * `const ok = await confirm({ risk: 'medium', title: 'إلغاء الحجز', confirmLabel: 'إلغاء الحجز' })`.
 * Pass `onConfirm` (async) to run the work inside the dialog with a pending spinner; the promise
 * then resolves `true` on success and the dialog stays open if the work rejects.
 */
export function useConfirm(): ConfirmFn {
  const confirm = useContext(ConfirmContext);
  if (!confirm) throw new Error('useConfirm must be used inside <ConfirmProvider>.');
  return confirm;
}
