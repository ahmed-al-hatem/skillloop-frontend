import { useId, type ReactNode, type RefObject } from 'react';
import { useModalDialog } from '@/shared/hooks/useModalDialog';
import { cn } from '@/shared/lib/cn';

const sizes = {
  sm: 'max-w-sm',
  md: 'max-w-[480px]',
  lg: 'max-w-[540px]',
} as const;

const iconTones = {
  primary: 'bg-accent text-primary',
  danger: 'bg-danger-muted text-danger',
  warning: 'bg-warning-muted text-warning',
  info: 'bg-info-muted text-info',
  success: 'bg-success-muted text-success',
} as const;

export type DialogProps = {
  open: boolean;
  /** Called with `false` when the user asks to close (Esc, backdrop click). */
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  /** Optional icon shown in a tinted tile before the title. */
  icon?: ReactNode;
  iconTone?: keyof typeof iconTones;
  /**
   * `center`: a confirmation (big icon tile, centred title and text), as in the member's
   * booking dialogs. `form` (default): icon and title on one row.
   */
  layout?: 'form' | 'center';
  /** Action buttons, laid out at the end of the dialog. */
  footer?: ReactNode;
  children?: ReactNode;
  size?: keyof typeof sizes;
  /** `false` ignores Esc and backdrop clicks — e.g. while a mutation is pending. */
  dismissible?: boolean;
  closeOnBackdropClick?: boolean;
  /** Element to focus on open. Defaults to the first focusable element. */
  initialFocusRef?: RefObject<HTMLElement | null>;
  role?: 'dialog' | 'alertdialog';
  className?: string;
};

/**
 * Modal dialog on the native `<dialog>` element: `showModal()` gives the focus trap,
 * makes the page inert and puts it in the top layer. Controlled: render it with
 * `open` and close it from `onOpenChange`. Content is unmounted while closed.
 */
export function Dialog({
  open,
  onOpenChange,
  title,
  description,
  icon,
  iconTone = 'primary',
  layout = 'form',
  footer,
  children,
  size = 'md',
  dismissible = true,
  closeOnBackdropClick = true,
  initialFocusRef,
  role = 'dialog',
  className,
}: DialogProps) {
  const dialogProps = useModalDialog({
    open,
    onOpenChange,
    dismissible,
    closeOnBackdropClick,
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
        // The scrollbar's space is kept (both sides, so the panel stays centred): a panel that only
        // just fits would otherwise get a scrollbar for a moment while it slides in, and jump sideways.
        'fixed inset-0 m-0 grid size-full max-h-none max-w-none [scrollbar-gutter:stable_both-edges] place-items-center overflow-y-auto bg-transparent p-3 text-foreground sm:p-4',
        'backdrop:bg-background/75 light:backdrop:bg-foreground/40',
      )}
    >
      <div
        className={cn(
          'flex w-full flex-col gap-5 rounded-[24px] bg-surface p-5 text-start shadow-2xl sm:rounded-[28px] sm:p-[26px]',
          'transition-[opacity,translate,scale] duration-modal ease-spring motion-reduce:transition-none',
          'starting:translate-y-2.5 starting:scale-96 starting:opacity-0',
          sizes[size],
          className,
        )}
      >
        <div
          className={cn(
            'flex gap-3.5',
            center ? 'flex-col items-center text-center' : 'items-center',
          )}
        >
          {icon && (
            <span
              aria-hidden="true"
              className={cn(
                'flex shrink-0 items-center justify-center',
                center
                  ? 'size-[68px] rounded-[22px] [&_svg]:size-[34px]'
                  : 'size-[52px] rounded-[18px] [&_svg]:size-7',
                iconTones[iconTone],
              )}
            >
              {icon}
            </span>
          )}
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
              <p
                id={descriptionId}
                className="text-sm leading-[1.7] text-pretty text-soft-foreground"
              >
                {description}
              </p>
            )}
          </div>
        </div>
        {children}
        {footer && <div className="flex flex-wrap justify-end gap-2.5">{footer}</div>}
      </div>
    </dialog>
  );
}
