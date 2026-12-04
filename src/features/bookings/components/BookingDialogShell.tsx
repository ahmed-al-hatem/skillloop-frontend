import { useId, type ReactNode, type RefObject } from 'react';
import { useModalDialog } from '@/shared/hooks/useModalDialog';
import { cn } from '@/shared/lib/cn';
import { DIALOG_ICONS, type DialogIconName } from '../lib/dialogIcons';
import { BookingIcon } from './BookingIcon';
import { DuoIcon } from './DuoIcon';

const tones = {
  primary: 'bg-accent text-primary',
  danger: 'bg-danger-muted text-danger',
} as const;

export type BookingDialogShellProps = {
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  icon: DialogIconName;
  tone?: keyof typeof tones;
  /** `center`: a confirmation (big icon, centred title). `form`: a header row and a close button. */
  layout: 'center' | 'form';
  open?: boolean;
  /** `alertdialog` ignores backdrop clicks: the member must pick a button. */
  role?: 'dialog' | 'alertdialog';
  /** `false` ignores Esc, backdrop clicks and the close button (e.g. while a request runs). */
  dismissible?: boolean;
  initialFocusRef?: RefObject<HTMLElement | null>;
  size?: 'md' | 'lg';
  footer?: ReactNode;
  children?: ReactNode;
};

/**
 * Modal card of the booking and dispute dialogs, on the native `<dialog>` (`useModalDialog`, the
 * same behaviour as the shared `Dialog`): rounded white card, two-tone icon tile, soft shadow.
 */
export function BookingDialogShell({
  onOpenChange,
  title,
  description,
  icon,
  tone = 'primary',
  layout,
  open = true,
  role = 'dialog',
  dismissible = true,
  initialFocusRef,
  size = 'md',
  footer,
  children,
}: BookingDialogShellProps) {
  const dialogProps = useModalDialog({
    open,
    onOpenChange,
    dismissible,
    closeOnBackdropClick: role === 'dialog',
    initialFocusRef,
  });
  const titleId = useId();
  const descriptionId = useId();
  const center = layout === 'center';

  if (!open) return null;

  return (
    <dialog
      {...dialogProps}
      role={role}
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      className={cn(
        'fixed inset-0 m-0 grid size-full max-h-none max-w-none [scrollbar-gutter:stable_both-edges] place-items-center overflow-y-auto bg-transparent p-3 text-foreground sm:p-4',
        'backdrop:bg-background/75 light:backdrop:bg-foreground/40',
      )}
    >
      <div
        className={cn(
          'flex w-full flex-col gap-4 rounded-[24px] bg-surface p-5 text-start shadow-2xl sm:rounded-[28px] sm:p-[26px]',
          'transition-[opacity,translate,scale] duration-modal ease-spring motion-reduce:transition-none',
          'starting:translate-y-2.5 starting:scale-96 starting:opacity-0',
          size === 'lg' ? 'max-w-[540px]' : 'max-w-[480px]',
        )}
      >
        <div
          className={cn(
            'flex gap-3.5',
            center ? 'flex-col items-center text-center' : 'items-start',
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              'flex shrink-0 items-center justify-center',
              center ? 'size-[68px] rounded-[22px]' : 'size-[52px] rounded-[18px]',
              tones[tone],
            )}
          >
            <DuoIcon icon={DIALOG_ICONS[icon]} className={center ? 'size-[34px]' : 'size-7'} />
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <h2
              id={titleId}
              className={cn(
                'font-extrabold text-balance outline-none',
                center ? 'text-xl sm:text-[21px]' : 'text-lg sm:text-[19px]',
              )}
            >
              {title}
            </h2>
            {description && (
              <p id={descriptionId} className="text-sm leading-[1.7] text-soft-foreground">
                {description}
              </p>
            )}
          </div>
          {!center && (
            <button
              type="button"
              aria-label="إغلاق"
              disabled={!dismissible}
              onClick={() => onOpenChange(false)}
              className="flex size-[34px] shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground transition-colors hover:bg-accent hover:text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-50"
            >
              <BookingIcon name="close" className="size-4" strokeWidth={2.2} />
            </button>
          )}
        </div>
        {children}
        {footer && <div className="flex gap-2.5">{footer}</div>}
      </div>
    </dialog>
  );
}
