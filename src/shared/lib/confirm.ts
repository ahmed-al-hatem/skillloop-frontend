import { createContext } from 'react';
import type { ConfirmDialogPayload, ConfirmDialogProps } from '@/shared/components/ConfirmDialog';

export type ConfirmOptions = Omit<
  ConfirmDialogProps,
  'open' | 'onOpenChange' | 'onConfirm' | 'isPending'
> & {
  /**
   * Async work to run on confirm. While it runs the dialog shows its pending spinner; the promise
   * resolves `true` when it succeeds. If it rejects the dialog stays open for a retry.
   */
  onConfirm?: (payload: ConfirmDialogPayload) => Promise<unknown> | void;
};

/** Resolves `true` when the user confirmed (and `onConfirm` succeeded), `false` otherwise. */
export type ConfirmFn = (options: ConfirmOptions) => Promise<boolean>;

export const ConfirmContext = createContext<ConfirmFn | null>(null);
