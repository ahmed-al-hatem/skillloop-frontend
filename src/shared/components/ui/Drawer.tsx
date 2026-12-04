import { useId, type ReactNode, type RefObject } from 'react';
import { useModalDialog } from '@/shared/hooks/useModalDialog';
import { cn } from '@/shared/lib/cn';

const sizes = {
  sm: 'w-[380px]',
  md: 'w-[460px]',
  lg: 'w-[560px]',
} as const;

const centeredSizes = {
  sm: 'max-w-sm',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
} as const;

export type DrawerProps = {
  open: boolean;
  /** Called with `false` when the user asks to close (Esc, backdrop click, close button). */
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  /** Sticky bar under the body. Laid out at the end; give a summary `me-auto` to keep it at the start. */
  footer?: ReactNode;
  /** The scrollable body. */
  children?: ReactNode;
  size?: keyof typeof sizes;
  /**
   * `center` (default): a panel in the middle of the page that fades and scales in, for forms and
   * details. `side`: a full-height sheet that slides in from one edge (see `side`).
   */
  placement?: 'center' | 'side';
  /**
   * Edge a `side` sheet slides in from. `end` (default — the left in RTL) for detail panels;
   * `start` (the right in RTL) for navigation menus whose open button sits at the start edge.
   */
  side?: 'start' | 'end';
  /** `false` ignores Esc, backdrop clicks and hides the close button — e.g. while saving. */
  dismissible?: boolean;
  closeOnBackdropClick?: boolean;
  /** Element to focus on open. Defaults to the first focusable element (the close button). */
  initialFocusRef?: RefObject<HTMLElement | null>;
  className?: string;
};

/**
 * Panel with a sticky header, a scrollable body and a footer bar (profile edit, booking detail,
 * categories edit). Centered by default; `placement="side"` slides it in from an edge (`side`:
 * `end` by default — the left in RTL — or `start`). Built on the same native `<dialog>` behaviour as `Dialog`: focus trap, Esc,
 * restored focus, `aria-modal`. Controlled; content is unmounted while closed.
 */
export function Drawer({
  open,
  onOpenChange,
  title,
  description,
  footer,
  children,
  size = 'md',
  placement = 'center',
  side = 'end',
  dismissible = true,
  closeOnBackdropClick = true,
  initialFocusRef,
  className,
}: DrawerProps) {
  const dialogProps = useModalDialog({
    open,
    onOpenChange,
    dismissible,
    closeOnBackdropClick,
    initialFocusRef,
  });
  const titleId = useId();
  const descriptionId = useId();

  if (!open) return null;

  const centered = placement === 'center';
  const fromStart = side === 'start';

  return (
    <dialog
      {...dialogProps}
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      className={cn(
        // `overflow-clip`, not `hidden`: a hidden box can still be scrolled by the browser. While the
        // panel slides in from off-screen, `showModal()` focuses its close button and the browser
        // scrolls the <dialog> sideways to show it, so the panel jumps (the body scrolls itself).
        'fixed inset-0 m-0 flex size-full max-h-none max-w-none overflow-clip bg-transparent text-foreground',
        centered ? 'items-center justify-center p-4' : fromStart ? 'justify-start' : 'justify-end',
        'backdrop:bg-background/65 light:backdrop:bg-foreground/40',
        'backdrop:transition-opacity backdrop:duration-modal backdrop:starting:opacity-0',
      )}
    >
      <div
        className={cn(
          'flex max-w-full flex-col bg-surface text-start shadow-2xl',
          centered
            ? [
                'max-h-full w-full rounded-[18px] border border-border',
                'transition-[opacity,translate,scale] duration-modal ease-spring motion-reduce:transition-none',
                'starting:translate-y-2.5 starting:scale-96 starting:opacity-0',
              ]
            : [
                'h-full border-border',
                'transition-[translate] duration-drawer ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none',
                // The dialog's `justify-*` puts the panel on its side; it slides in from beyond that edge.
                fromStart
                  ? 'border-e starting:-translate-x-full rtl:starting:translate-x-full'
                  : 'border-s starting:translate-x-full rtl:starting:-translate-x-full',
              ],
          centered ? centeredSizes[size] : sizes[size],
          className,
        )}
      >
        <div className="flex items-center gap-3 border-b border-border px-6 py-5">
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <h2 id={titleId} className="text-lg font-bold outline-none">
              {title}
            </h2>
            {description && (
              <p id={descriptionId} className="text-sm text-muted-foreground">
                {description}
              </p>
            )}
          </div>
          {dismissible && (
            <button
              type="button"
              aria-label="إغلاق"
              onClick={() => onOpenChange(false)}
              className="flex size-9 flex-none items-center justify-center rounded-[9px] bg-muted text-foreground transition-colors hover:bg-accent"
            >
              <svg
                className="size-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
        <div className="flex flex-1 flex-col gap-3 overflow-y-auto px-6 py-5">{children}</div>
        {footer && (
          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-border px-6 py-4">
            {footer}
          </div>
        )}
      </div>
    </dialog>
  );
}
