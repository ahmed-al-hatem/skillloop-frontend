import { useRef, useState, type ReactNode } from 'react';
import { Button } from '@/shared/components/ui/Button';
import { cn } from '@/shared/lib/cn';
import type { DialogFact } from '../lib/bookingActions';
import type { DialogIconName } from '../lib/dialogIcons';
import { DIALOG_BACK_BUTTON, DIALOG_GLOW, DIALOG_MAIN_BUTTON } from '../lib/dialogStyles';
import { BookingDialogFact } from './BookingDialogFact';
import { BookingDialogShell } from './BookingDialogShell';

export type BookingConfirmDialogProps = {
  onOpenChange: (open: boolean) => void;
  open?: boolean;
  icon: DialogIconName;
  title: string;
  lead: string;
  /** The booking card or the points transfer, between the lead and the facts. */
  summary?: ReactNode;
  facts: DialogFact[];
  footnote?: string;
  confirmLabel: string;
  cancelLabel?: string;
  /** `high`: soft red icon and a red confirm button. */
  risk: 'medium' | 'high';
  isPending?: boolean;
  /** When it resolves the dialog closes; when it rejects the dialog stays open for a retry. */
  onConfirm: () => Promise<unknown>;
};

/**
 * Confirmation of a booking step (design «نوافذ التأكيد»): what happens, where the points go and
 * whether it can be undone. Esc closes it, a backdrop click doesn't, focus starts on «رجوع» so Enter
 * never confirms by accident, and it stays open with a spinner while the request runs.
 */
export function BookingConfirmDialog({
  onOpenChange,
  open = true,
  icon,
  title,
  lead,
  summary,
  facts,
  footnote,
  confirmLabel,
  cancelLabel = 'رجوع',
  risk,
  isPending = false,
  onConfirm,
}: BookingConfirmDialogProps) {
  const [submitting, setSubmitting] = useState(false);
  const pending = isPending || submitting;
  const cancelRef = useRef<HTMLButtonElement>(null);

  async function confirm() {
    if (pending) return;
    setSubmitting(true);
    try {
      await onConfirm();
      onOpenChange(false);
    } catch {
      // The action shows its own error toast; keep the dialog for a retry.
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <BookingDialogShell
      open={open}
      onOpenChange={onOpenChange}
      role="alertdialog"
      layout="center"
      icon={icon}
      tone={risk === 'high' ? 'danger' : 'primary'}
      title={title}
      description={lead}
      dismissible={!pending}
      initialFocusRef={cancelRef}
      footer={
        <>
          <Button
            isLoading={pending}
            onClick={() => void confirm()}
            className={cn(
              DIALOG_MAIN_BUTTON,
              risk === 'high'
                ? 'bg-danger text-danger-foreground shadow-md shadow-danger/25 hover:bg-danger/90'
                : DIALOG_GLOW,
            )}
          >
            {confirmLabel}
          </Button>
          <Button
            ref={cancelRef}
            variant="outline"
            disabled={pending}
            onClick={() => onOpenChange(false)}
            className={DIALOG_BACK_BUTTON}
          >
            {cancelLabel}
          </Button>
        </>
      }
    >
      {summary}
      {facts.length > 0 && (
        <div className="flex flex-col gap-2">
          {facts.map((f) => (
            <BookingDialogFact key={f.text} {...f} />
          ))}
        </div>
      )}
      {footnote && (
        <p className="order-last -mt-1 text-center text-[12.5px] text-muted-foreground">
          {footnote}
        </p>
      )}
    </BookingDialogShell>
  );
}
