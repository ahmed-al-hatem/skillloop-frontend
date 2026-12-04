import { useId, type ReactNode } from 'react';
import { useModalDialog } from '@/shared/hooks/useModalDialog';
import { BookingIcon } from './BookingIcon';

export type BookingDrawerShellProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  /** The category tile before the title. */
  icon?: ReactNode;
  /** Under the title: the status chip and the service type. */
  meta?: ReactNode;
  /** Under the title row, still in the header: the booking steps. */
  steps?: ReactNode;
  footer?: ReactNode;
  children?: ReactNode;
};

/**
 * Panel of the booking details (design «نوافذ تفاصيل الحجز»), on the native `<dialog>` through
 * `useModalDialog` like the shared `Drawer`: white header with the service and its steps, a soft
 * scrolling body of white cards, and the actions at the bottom.
 */
export function BookingDrawerShell({
  open,
  onOpenChange,
  title,
  icon,
  meta,
  steps,
  footer,
  children,
}: BookingDrawerShellProps) {
  const dialogProps = useModalDialog({ open, onOpenChange });
  const titleId = useId();

  if (!open) return null;

  return (
    <dialog
      {...dialogProps}
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 m-0 flex size-full max-h-none max-w-none items-center justify-center overflow-clip bg-transparent p-2 text-foreground backdrop:bg-background/65 backdrop:transition-opacity backdrop:duration-modal sm:p-4 backdrop:starting:opacity-0 light:backdrop:bg-foreground/40"
    >
      <div className="flex max-h-full w-full max-w-[520px] flex-col overflow-hidden rounded-[24px] bg-background text-start shadow-2xl transition-[opacity,translate,scale] duration-modal ease-spring motion-reduce:transition-none sm:rounded-[28px] starting:translate-y-2.5 starting:scale-96 starting:opacity-0">
        <header className="flex flex-col gap-4 border-b border-border bg-surface px-5 pt-5 pb-4 sm:px-6">
          <div className="flex items-start gap-3">
            {icon}
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <h2
                id={titleId}
                className="text-lg leading-snug font-extrabold text-balance outline-none sm:text-xl"
              >
                {title}
              </h2>
              {meta}
            </div>
            <button
              type="button"
              aria-label="إغلاق"
              onClick={() => onOpenChange(false)}
              className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground transition-colors hover:bg-accent hover:text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              <BookingIcon name="close" className="size-4" strokeWidth={2.2} />
            </button>
          </div>
          {steps}
        </header>
        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 py-4 *:shrink-0 sm:px-5">
          {children}
        </div>
        {footer && (
          <div className="border-t border-border bg-surface px-4 py-4 sm:px-5">{footer}</div>
        )}
      </div>
    </dialog>
  );
}
