import type { ReactNode } from 'react';
import { Link } from 'react-router';
import type { Me } from '@/features/auth';
import { useBuyPointsHref } from '@/features/wallet';
import logoOnDarkUrl from '@/shared/assets/brand/logo-on-dark.svg';
import logoOnLightUrl from '@/shared/assets/brand/logo-on-light.svg';
import { Avatar } from '@/shared/components/ui/Avatar';
import { Drawer } from '@/shared/components/ui/Drawer';
import { Skeleton } from '@/shared/components/ui/Skeleton';
import { Switch } from '@/shared/components/ui/Switch';
import { ROUTES } from '@/shared/constants/routes';
import { useTheme } from '@/shared/hooks/useTheme';
import { cn } from '@/shared/lib/cn';
import { HeaderPoints } from './HeaderPoints';
import { MenuIcon } from './MenuIcon';
import { mobileMenuItemClass } from './mobileMenuStyles';
import { PendingBookingsCount } from './PendingBookingsCount';

export type MobileMenuProps = {
  open: boolean;
  /** Logged-in member, `null` for a visitor. */
  user: Me | null | undefined;
  /** The stored session is still being checked. */
  sessionLoading: boolean;
  /** The page links, already styled with `mobileMenuItemClass`. */
  nav: ReactNode;
  /** Closes the menu (also after following a link). */
  onClose: () => void;
  /** Asks to log out. The confirmation dialog lives in the header, which outlasts this menu. */
  onLogout: () => void;
};

const accountLinkClass = cn(mobileMenuItemClass, 'hover:bg-accent');

/**
 * The header's menu below `lg`: a side drawer from the start edge, where the menu button sits
 * (shared `Drawer`: focus trap, Esc, backdrop tap, scroll lock). Who is logged in with a balance strip
 * (points and a buy shortcut; the bell stays in the bar), the page links,
 * the account links; at the bottom the theme switch and logout. Visitors get login and register.
 */
export function MobileMenu({
  open,
  user,
  sessionLoading,
  nav,
  onClose,
  onLogout,
}: MobileMenuProps) {
  const buyHref = useBuyPointsHref();
  const { theme, toggleTheme } = useTheme();

  const footer = (
    <div className="flex w-full flex-col gap-2">
      <label className="flex h-12 cursor-pointer items-center justify-between gap-3 rounded-xl px-3 hover:bg-muted">
        <span className="text-base">الوضع الداكن</span>
        <Switch checked={theme === 'dark'} onCheckedChange={toggleTheme} />
      </label>
      {user ? (
        <button
          type="button"
          onClick={onLogout}
          className={cn(mobileMenuItemClass, 'text-danger hover:bg-danger-muted')}
        >
          <MenuIcon name="logout" className="rtl:-scale-x-100" />
          تسجيل الخروج
        </button>
      ) : (
        !sessionLoading && (
          <div className="flex flex-col gap-2 pt-1">
            <Link
              to={ROUTES.login}
              onClick={onClose}
              className="inline-flex h-12 items-center justify-center rounded-xl bg-primary text-base font-bold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              تسجيل دخول
            </Link>
            <Link
              to={ROUTES.register}
              onClick={onClose}
              className="inline-flex h-12 items-center justify-center rounded-xl border border-primary text-base font-bold text-primary transition-colors hover:bg-accent"
            >
              إنشاء حساب
            </Link>
          </div>
        )
      )}
    </div>
  );

  return (
    <Drawer
      open={open}
      onOpenChange={(next) => !next && onClose()}
      placement="side"
      side="start"
      className="w-[min(85vw,320px)]"
      title={
        <>
          <img
            src={logoOnDarkUrl}
            width={178}
            height={47}
            alt="SkillLoop"
            className="h-8 w-auto light:hidden"
          />
          <img
            src={logoOnLightUrl}
            width={178}
            height={47}
            alt="SkillLoop"
            className="hidden h-8 w-auto light:block"
          />
        </>
      }
      footer={footer}
    >
      {/* The drawer pads its body for forms; menu rows bring their own padding. */}
      <div id="site-menu" className="-mx-3 flex flex-col gap-3">
        {sessionLoading ? (
          <div
            role="status"
            aria-label="جارٍ التحقق من تسجيل الدخول"
            className="flex items-center gap-3 rounded-2xl bg-muted p-3"
          >
            <Skeleton className="size-9 rounded-full" />
            <Skeleton className="h-4 w-32" />
          </div>
        ) : (
          user && (
            // Who is logged in, then a balance strip: the email keeps the full width and wraps
            // instead of being cut, and the balance gets a label and a buy shortcut.
            <div className="flex flex-col gap-3 rounded-2xl bg-muted p-3">
              <Link
                to={ROUTES.profile}
                onClick={onClose}
                className="flex items-center gap-3 rounded-xl focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                <Avatar name={user.fullName} src={user.photoUrl} size="md" decorative />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="font-bold break-words">{user.fullName}</span>
                  <span dir="ltr" className="text-end text-xs break-all text-muted-foreground">
                    {user.email}
                  </span>
                </span>
              </Link>
              <div className="flex items-center gap-2 border-t border-border pt-3">
                <span aria-hidden="true" className="text-sm text-muted-foreground">
                  رصيدك
                </span>
                <HeaderPoints
                  onNavigate={onClose}
                  className="inline-flex h-9 items-center px-1 text-base leading-none hover:text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                />
                <Link
                  to={buyHref}
                  onClick={onClose}
                  className="ms-auto inline-flex h-9 items-center gap-1 rounded-full border border-primary px-3 text-sm font-bold text-primary transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2.5}
                    strokeLinecap="round"
                    className="size-4"
                  >
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                  شراء نقاط
                </Link>
              </div>
            </div>
          )
        )}

        <nav aria-label="القائمة الرئيسية" className="flex flex-col gap-1">
          {nav}
        </nav>

        {user && (
          <section aria-labelledby="mobile-menu-account" className="border-t border-border pt-3">
            <h3
              id="mobile-menu-account"
              className="px-3 pb-1 text-xs font-semibold text-muted-foreground"
            >
              حسابي
            </h3>
            <div className="flex flex-col gap-1">
              <Link to={ROUTES.profile} onClick={onClose} className={accountLinkClass}>
                <MenuIcon name="profile" />
                ملفي الشخصي
              </Link>
              <Link
                to={ROUTES.profileTab('bookings')}
                onClick={onClose}
                className={accountLinkClass}
              >
                <MenuIcon name="bookings" />
                حجوزاتي
                <PendingBookingsCount />
              </Link>
            </div>
          </section>
        )}
      </div>
    </Drawer>
  );
}
