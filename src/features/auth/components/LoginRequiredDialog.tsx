import { useId, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router';
import { ROUTES } from '@/shared/constants/routes';
import { useModalDialog } from '@/shared/hooks/useModalDialog';
import { cn } from '@/shared/lib/cn';
import { withNext } from '@/shared/lib/next';
import badgeOnDarkUrl from '../assets/icons/badge-login-on-dark.svg';
import badgeOnLightUrl from '../assets/icons/badge-login-on-light.svg';
import { authStrings } from '../auth.strings';

const t = authStrings.loginRequired;

const linkClass =
  'inline-flex h-12 flex-1 items-center justify-center rounded-[14px] px-4 text-lg font-bold transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none';

export type LoginRequiredCopy = {
  /** Defaults to «سجّل دخولك لتكمل الحجز». */
  title?: ReactNode;
  /** Defaults to «حسابك يحفظ حجوزاتك ونقاطك.». */
  description?: ReactNode;
};

export type LoginRequiredDialogProps = LoginRequiredCopy & {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

/**
 * Asks a guest to log in or sign up before a protected action (booking, creating a service).
 * Both links carry `?next=` = the current page, so the member comes back here afterwards.
 * Usually rendered through `useRequireAuth()`.
 */
export function LoginRequiredDialog({
  open,
  onOpenChange,
  title = t.title,
  description = t.body,
}: LoginRequiredDialogProps) {
  const dialogProps = useModalDialog({ open, onOpenChange });
  const location = useLocation();
  const titleId = useId();
  const descriptionId = useId();

  if (!open) return null;

  const here = location.pathname + location.search + location.hash;

  return (
    <dialog
      {...dialogProps}
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      className={cn(
        'fixed inset-0 m-0 grid size-full max-h-none max-w-none place-items-center overflow-y-auto bg-transparent p-4 text-foreground',
        'backdrop:bg-background/75 light:backdrop:bg-foreground/40',
      )}
    >
      <div
        className={cn(
          'relative flex w-full max-w-[676px] flex-col items-center gap-4 rounded-[27px] bg-surface px-5 pt-12 pb-5 text-center shadow-2xl sm:p-[34px]',
          'transition-[opacity,translate,scale] duration-modal ease-spring motion-reduce:transition-none',
          'starting:translate-y-2.5 starting:scale-96 starting:opacity-0',
        )}
      >
        <button
          type="button"
          aria-label={t.close}
          onClick={() => onOpenChange(false)}
          className="absolute start-4 top-4 flex size-9 items-center justify-center rounded-[9px] text-foreground transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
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

        <img src={badgeOnDarkUrl} alt="" width={80} height={80} className="light:hidden" />
        <img src={badgeOnLightUrl} alt="" width={80} height={80} className="hidden light:block" />

        <div className="flex w-full flex-col items-center gap-4 p-4">
          <h2 id={titleId} className="text-2xl font-bold sm:text-[32px] sm:leading-10">
            {title}
          </h2>
          <p
            id={descriptionId}
            className="max-w-[467px] text-lg leading-relaxed text-foreground/85 sm:text-xl"
          >
            {description}
          </p>
        </div>

        <div className="flex w-full flex-col gap-3 p-4 sm:flex-row sm:gap-5">
          <Link
            to={withNext(ROUTES.login, here)}
            className={cn(linkClass, 'bg-primary text-primary-foreground hover:bg-primary/90')}
          >
            {t.login}
          </Link>
          <Link
            to={withNext(ROUTES.register, here)}
            className={cn(linkClass, 'border border-foreground text-foreground hover:bg-muted')}
          >
            {t.register}
          </Link>
        </div>
      </div>
    </dialog>
  );
}
