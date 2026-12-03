import { createContext } from 'react';

/** Default auto-hide delay. Keep in sync with `--toast-auto-hide` in src/styles/index.css. */
export const TOAST_DURATION_MS = 4500;
/** Auto-hide delay for toasts with an action (Undo). Keep in sync with `--toast-auto-hide-long`. */
export const TOAST_ACTION_DURATION_MS = 7000;
/** Older toasts are dropped when more than this many are on screen. */
export const TOAST_LIMIT = 3;

export type ToastVariant = 'success' | 'error' | 'info';

export type ToastAction = {
  /** Button text, e.g. "تراجع" (Undo). */
  label: string;
  /** Runs on click; the toast closes right after. */
  onClick: () => void;
};

export type ToastOptions = {
  description?: string;
  action?: ToastAction;
  /**
   * Auto-hide delay in ms. Defaults to `TOAST_DURATION_MS`, or `TOAST_ACTION_DURATION_MS` when
   * the toast has an `action`. The progress bar only has two speeds (4.5 s, 7 s): any duration
   * above the default shows the 7 s bar, so keep custom values close to one of them.
   */
  duration?: number;
};

export type ToastItem = ToastOptions & {
  id: number;
  variant: ToastVariant;
  title: string;
};

/** The delay a toast hides after: its own `duration`, else by whether it has an action. */
export function getToastDuration(toast: Pick<ToastOptions, 'action' | 'duration'>): number {
  return toast.duration ?? (toast.action ? TOAST_ACTION_DURATION_MS : TOAST_DURATION_MS);
}

export type ToastApi = {
  show: (toast: Omit<ToastItem, 'id'>) => number;
  success: (title: string, options?: ToastOptions) => number;
  error: (title: string, options?: ToastOptions) => number;
  info: (title: string, options?: ToastOptions) => number;
  dismiss: (id: number) => void;
};

export const ToastContext = createContext<ToastApi | null>(null);
