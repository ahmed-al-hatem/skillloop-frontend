import type { ReactNode } from 'react';
import { Link } from 'react-router';
import type { Me } from '@/features/auth';
import { useBuyPointsHref } from '@/features/wallet';
import { ThemeToggle } from '@/shared/components/ThemeToggle';
import { Avatar } from '@/shared/components/ui/Avatar';
import { Skeleton } from '@/shared/components/ui/Skeleton';
import { ROUTES } from '@/shared/constants/routes';
import { cn } from '@/shared/lib/cn';
import bellUrl from '../assets/bell.svg';
import unreadBellUrl from '../assets/bell_n.svg';
import { useLogoutToHome } from '../hooks/useLogoutToHome';
import { HeaderPoints } from './HeaderPoints';
import { mobileMenuItemClass } from './mobileMenuStyles';

export type MobileMenuProps = {
  /** Logged-in member, `null` for a visitor. */
  user: Me | null | undefined;
  /** The stored session is still being checked. */
  sessionLoading: boolean;
  hasUnreadNotifications: boolean;
  /** The page links, already styled with `mobileMenuItemClass`. */
  nav: ReactNode;
  /** Closes the menu. */
  onNavigate: () => void;
};

/**
 * The header's menu below `lg`: who is logged in (with points and notifications), the page links,
 * the account links, then the theme. Visitors get the page links and a full-width login button.
 */
export function MobileMenu({
  user,
  sessionLoading,
  hasUnreadNotifications,
  nav,
  onNavigate,
}: MobileMenuProps) {
  const logout = useLogoutToHome();
  const buyHref = useBuyPointsHref();

  return (
    <div
      id="site-menu"
      className="max-h-[calc(100dvh-72px)] overflow-y-auto overscroll-contain border-t border-border px-4 pt-3 pb-5 sm:px-6 lg:hidden"
    >
      {sessionLoading ? (
        <div
          role="status"
          aria-label="جارٍ التحقق من تسجيل الدخول"
          className="mb-3 flex items-center gap-3 rounded-2xl bg-muted p-3"
        >
          <Skeleton className="size-9 rounded-full" />
          <Skeleton className="h-4 w-32" />
        </div>
      ) : (
        user && (
          // Two rows: who is logged in gets the full width (a truncated Latin name loses its
          // start in RTL), then the balance and notifications.
          <div className="mb-3 flex flex-col rounded-2xl bg-muted p-3">
            <div className="flex items-center gap-3">
              <Avatar name={user.fullName} src={user.photoUrl} size="md" decorative />
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="font-bold break-words">{user.fullName}</span>
                <span dir="ltr" className="truncate text-end text-xs text-muted-foreground">
                  {user.email}
                </span>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-border ps-1 pt-2">
              <HeaderPoints onNavigate={onNavigate} />
              <Link
                to={ROUTES.notifications}
                onClick={onNavigate}
                aria-label={
                  hasUnreadNotifications ? 'الإشعارات، توجد إشعارات غير مقروءة' : 'الإشعارات'
                }
                className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                <img
                  src={hasUnreadNotifications ? unreadBellUrl : bellUrl}
                  alt=""
                  className="size-6"
                />
              </Link>
            </div>
          </div>
        )
      )}

      <nav aria-label="القائمة الرئيسية" className="flex flex-col gap-1">
        {nav}
      </nav>

      {user && (
        <section aria-labelledby="mobile-menu-account" className="mt-3 border-t border-border pt-3">
          <h2
            id="mobile-menu-account"
            className="px-3 pb-1 text-xs font-semibold text-muted-foreground"
          >
            حسابي
          </h2>
          <div className="flex flex-col gap-1">
            <Link
              to={ROUTES.profile}
              onClick={onNavigate}
              className={cn(mobileMenuItemClass, 'hover:bg-accent')}
            >
              ملفي الشخصي
            </Link>
            <Link
              to={buyHref}
              onClick={onNavigate}
              className={cn(mobileMenuItemClass, 'hover:bg-accent')}
            >
              شراء نقاط
            </Link>
            <button
              type="button"
              onClick={() => {
                onNavigate();
                void logout();
              }}
              className={cn(mobileMenuItemClass, 'text-danger hover:bg-danger-muted')}
            >
              تسجيل الخروج
            </button>
          </div>
        </section>
      )}

      <div className="mt-3 flex items-center justify-between border-t border-border ps-3 pt-3">
        <span className="text-sm text-muted-foreground">المظهر</span>
        <ThemeToggle />
      </div>

      {!sessionLoading && !user && (
        <Link
          to={ROUTES.login}
          onClick={onNavigate}
          className="mt-4 inline-flex h-12 w-full items-center justify-center rounded-xl bg-primary text-lg font-bold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          تسجيل دخول
        </Link>
      )}
    </div>
  );
}
