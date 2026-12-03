import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router';
import { ROUTES } from '@/shared/constants/routes';
import { cn } from '@/shared/lib/cn';
import { withNext } from '@/shared/lib/next';
import badgeOnDarkUrl from '../assets/icons/badge-login-on-dark.svg';
import badgeOnLightUrl from '../assets/icons/badge-login-on-light.svg';
import { authStrings } from '../auth.strings';
import { AuthModal } from './AuthModal';

const t = authStrings.loginRequired;

const linkClass =
  'inline-flex h-12 w-full shrink-0 items-center sm:w-auto sm:flex-1 justify-center rounded-[14px] px-4 text-lg font-bold transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none';

export type LoginRequiredCopy = {
  /** Defaults to «قبل إتمام أي مهمة». */
  title?: ReactNode;
  /** Defaults to the Figma text about confirming the booking. */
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
  const location = useLocation();
  const here = location.pathname + location.search + location.hash;

  return (
    <AuthModal
      open={open}
      onOpenChange={onOpenChange}
      badge={{ light: badgeOnLightUrl, dark: badgeOnDarkUrl, width: 90, height: 83 }}
      title={title}
      description={<p>{description}</p>}
    >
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
    </AuthModal>
  );
}
