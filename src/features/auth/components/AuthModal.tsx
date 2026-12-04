import { useId, type ReactNode, type RefObject } from 'react';
import { useModalDialog } from '@/shared/hooks/useModalDialog';
import { cn } from '@/shared/lib/cn';
import { authStrings } from '../auth.strings';

export type AuthModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Light and dark versions of the Figma badge above the title. */
  badge: { light: string; dark: string; width: number; height: number };
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  /**
   * `compact`: the 20px-radius, 16px-padding card (Figma «لم يصلك الرمز؟»).
   * `confirm`: a 440px card with a smaller title and text, for a short yes/no question.
   */
  variant?: 'default' | 'compact' | 'confirm';
  /** `false` blocks Esc, backdrop clicks and the close button (e.g. while logging out). */
  dismissible?: boolean;
  /** Element to focus on open, e.g. the safe choice of a confirmation. */
  initialFocusRef?: RefObject<HTMLElement | null>;
};

/**
 * Shell of the Figma auth modals (login required, welcome gift, resend link): a 676px white card
 * with the close button at the top start, a badge, a centered title and description. Built on
 * the native `<dialog>` through `useModalDialog`, like `Dialog`.
 */
export function AuthModal({
  open,
  onOpenChange,
  badge,
  title,
  description,
  children,
  variant = 'default',
  dismissible = true,
  initialFocusRef,
}: AuthModalProps) {
  const dialogProps = useModalDialog({ open, onOpenChange, dismissible, initialFocusRef });
  const titleId = useId();
  const descriptionId = useId();
  const compact = variant === 'compact';
  const confirm = variant === 'confirm';

  if (!open) return null;

  return (
    <dialog
      {...dialogProps}
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      className={cn(
        // The scrollbar's space is kept (both sides, so the panel stays centred): a panel that only
        // just fits would otherwise get a scrollbar for a moment while it slides in, and jump sideways.
        'fixed inset-0 m-0 grid size-full max-h-none max-w-none [scrollbar-gutter:stable_both-edges] place-items-center overflow-y-auto bg-transparent p-4 text-foreground',
        'backdrop:bg-background/75 light:backdrop:bg-foreground/40',
      )}
    >
      <div
        className={cn(
          'relative flex w-full flex-col items-center bg-surface text-center shadow-2xl',
          compact && 'max-w-[676px] gap-3 rounded-[20px] p-4',
          confirm && 'max-w-[440px] gap-5 rounded-[24px] px-5 pt-12 pb-5 sm:px-7 sm:pb-7',
          variant === 'default' && 'max-w-[676px] gap-4 rounded-[27px] px-5 pt-12 pb-5 sm:p-[34px]',
          'transition-[opacity,translate,scale] duration-modal ease-spring motion-reduce:transition-none',
          'starting:translate-y-2.5 starting:scale-96 starting:opacity-0',
        )}
      >
        <button
          type="button"
          aria-label={authStrings.loginRequired.close}
          onClick={() => onOpenChange(false)}
          disabled={!dismissible}
          className={cn(
            'absolute flex size-9 items-center justify-center rounded-[9px] text-foreground transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50',
            compact ? 'start-2.5 top-2.5' : 'start-3.5 top-3.5',
          )}
        >
          <svg
            className="size-6"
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

        <div
          className={cn(
            'flex w-full flex-col items-center',
            compact && 'gap-2',
            confirm && 'gap-3',
            variant === 'default' && 'gap-4',
          )}
        >
          <img
            src={badge.dark}
            alt=""
            width={badge.width}
            height={badge.height}
            className="light:hidden"
          />
          <img
            src={badge.light}
            alt=""
            width={badge.width}
            height={badge.height}
            className="hidden light:block"
          />
          <h2
            id={titleId}
            className={cn(
              'font-bold tracking-tight',
              compact || confirm
                ? 'text-2xl leading-[34px]'
                : 'text-2xl sm:text-[32px] sm:leading-10',
            )}
          >
            {title}
          </h2>
          {description && (
            <div
              id={descriptionId}
              className={cn(
                'flex max-w-[487px] flex-col gap-2',
                compact && 'text-base leading-6',
                confirm && 'text-base leading-relaxed text-soft-foreground',
                variant === 'default' && 'text-lg leading-snug sm:text-xl',
              )}
            >
              {description}
            </div>
          )}
        </div>

        {children}
      </div>
    </dialog>
  );
}
