import { useId, useRef, useState, type ReactNode } from 'react';
import { Button } from '@/shared/components/ui/Button';
import { useModalDialog } from '@/shared/hooks/useModalDialog';
import { cn } from '@/shared/lib/cn';

/** Two-tone warning triangle: the shape tinted under the stroke, as in the booking dialogs. */
const WARN = 'M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z';

export type DangerConfirmDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description: ReactNode;
  /** The red button, e.g. «أرشفة الخدمة». */
  confirmLabel: string;
  /** Shown on the red button while `onConfirm` runs, e.g. «جارٍ الأرشفة…». */
  pendingLabel?: string;
  /** Defaults to «إلغاء». */
  cancelLabel?: string;
  /** E.g. `mutation.isPending`. Also pending while `onConfirm`'s promise runs. */
  isPending?: boolean;
  /** When it resolves the dialog closes; when it rejects it stays open for a retry. */
  onConfirm: () => unknown;
};

/**
 * Confirm for a destructive member action (delete, archive, discard), in the booking dialogs'
 * look: centred red icon tile, bigger title, a red main button and a compact cancel. Esc closes
 * it, a backdrop click doesn't, and focus starts on cancel so Enter never confirms by accident.
 * While pending it can't be closed and the red button shows a spinner.
 */
export function DangerConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  pendingLabel,
  cancelLabel = 'إلغاء',
  isPending = false,
  onConfirm,
}: DangerConfirmDialogProps) {
  const [submitting, setSubmitting] = useState(false);
  const pending = isPending || submitting;
  const cancelRef = useRef<HTMLButtonElement>(null);
  const dialogProps = useModalDialog({
    open,
    onOpenChange,
    dismissible: !pending,
    closeOnBackdropClick: false,
    initialFocusRef: cancelRef,
  });
  const titleId = useId();
  const descriptionId = useId();

  async function confirm() {
    if (pending) return;
    setSubmitting(true);
    try {
      await onConfirm();
      onOpenChange(false);
    } catch {
      // The caller reports the error; keep the dialog for a retry.
    } finally {
      setSubmitting(false);
    }
  }

  if (!open) return null;

  return (
    <dialog
      {...dialogProps}
      role="alertdialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      className={cn(
        'fixed inset-0 m-0 grid size-full max-h-none max-w-none place-items-center overflow-y-auto bg-transparent p-3 text-foreground sm:p-4',
        'backdrop:bg-background/75 light:backdrop:bg-foreground/40',
      )}
    >
      <div
        className={cn(
          'flex w-full max-w-[440px] flex-col gap-5 rounded-[24px] bg-surface p-5 text-center shadow-2xl sm:rounded-[28px] sm:p-[26px]',
          'transition-[opacity,translate,scale] duration-modal ease-spring motion-reduce:transition-none',
          'starting:translate-y-2.5 starting:scale-96 starting:opacity-0',
        )}
      >
        <div className="flex flex-col items-center gap-3.5">
          <span
            aria-hidden="true"
            className="flex size-[68px] items-center justify-center rounded-[22px] bg-danger-muted text-danger"
          >
            <svg viewBox="0 0 24 24" fill="none" className="size-[34px]">
              <path d={WARN} className="fill-current opacity-20" />
              <path
                d={`${WARN}M12 9v4M12 17h.01`}
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <div className="flex flex-col gap-1">
            <h2 id={titleId} className="text-xl font-extrabold text-balance sm:text-[21px]">
              {title}
            </h2>
            <p
              id={descriptionId}
              className="text-sm leading-[1.7] text-pretty text-soft-foreground"
            >
              {description}
            </p>
          </div>
        </div>
        <div className="flex gap-2.5">
          <Button
            onClick={() => void confirm()}
            isLoading={pending}
            aria-busy={pending || undefined}
            className="h-12 min-w-0 flex-1 rounded-[14px] bg-danger text-[15px] font-extrabold text-danger-foreground shadow-md shadow-danger/25 hover:bg-danger/90"
          >
            {pending && pendingLabel ? pendingLabel : confirmLabel}
          </Button>
          <Button
            ref={cancelRef}
            variant="outline"
            disabled={pending}
            onClick={() => onOpenChange(false)}
            className="h-12 shrink-0 rounded-[14px] border-border bg-surface px-5 text-[15px] font-bold"
          >
            {cancelLabel}
          </Button>
        </div>
      </div>
    </dialog>
  );
}
