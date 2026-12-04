import { useId, useRef } from 'react';
import { Button } from '@/shared/components/ui/Button';
import { useModalDialog } from '@/shared/hooks/useModalDialog';
import { cn } from '@/shared/lib/cn';

/** Two-tone warning triangle: the shape tinted under the stroke, as in the booking dialogs. */
const WARN = 'M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z';

export type DiscardChangesDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDiscard: () => void;
};

/**
 * «تجاهل التغييرات؟»: the confirm shown when a modal with unsaved changes is closed
 * (`useDiscardGuard`). Same card as the booking dialogs: centred icon tile, red main button and a
 * compact «متابعة التعديل». Esc closes it, a backdrop click doesn't, and focus starts on
 * «متابعة التعديل» so Enter never discards by accident.
 */
export function DiscardChangesDialog({ open, onOpenChange, onDiscard }: DiscardChangesDialogProps) {
  const keepRef = useRef<HTMLButtonElement>(null);
  const dialogProps = useModalDialog({
    open,
    onOpenChange,
    closeOnBackdropClick: false,
    initialFocusRef: keepRef,
  });
  const titleId = useId();
  const descriptionId = useId();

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
              تجاهل التغييرات؟
            </h2>
            <p id={descriptionId} className="text-sm leading-[1.7] text-soft-foreground">
              لم تحفظ ما عدّلته، وستضيع التغييرات إن أغلقت الآن.
            </p>
          </div>
        </div>
        <div className="flex gap-2.5">
          <Button
            onClick={() => {
              onDiscard();
              onOpenChange(false);
            }}
            className="h-12 min-w-0 flex-1 rounded-[14px] bg-danger text-[15px] font-extrabold text-danger-foreground shadow-md shadow-danger/25 hover:bg-danger/90"
          >
            تجاهل التغييرات
          </Button>
          <Button
            ref={keepRef}
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="h-12 shrink-0 rounded-[14px] border-border bg-surface px-5 text-[15px] font-bold"
          >
            متابعة التعديل
          </Button>
        </div>
      </div>
    </dialog>
  );
}
