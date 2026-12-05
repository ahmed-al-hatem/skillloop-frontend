import { useState } from 'react';
import { Link, NavLink, type To } from 'react-router';
import { useCurrentUser } from '@/features/auth';
import { useUnreadNotificationsCount } from '@/features/notifications';
import { POINTS_FALLBACK_ATTR } from '@/features/wallet';
import logoOnDarkUrl from '@/shared/assets/brand/logo-on-dark.svg';
import logoOnLightUrl from '@/shared/assets/brand/logo-on-light.svg';
import { ThemeToggle } from '@/shared/components/ThemeToggle';
import { Skeleton } from '@/shared/components/ui/Skeleton';
import { ROUTES } from '@/shared/constants/routes';
import { useHideOnScroll } from '@/shared/hooks/useHideOnScroll';
import { cn } from '@/shared/lib/cn';
import bellUrl from '../assets/bell.svg';
import unreadBellUrl from '../assets/bell_n.svg';
import { HeaderPoints } from './HeaderPoints';
import { headerIconButtonClass, headerPointsClass } from './headerStyles';
import { MemberLogoutDialog } from './MemberLogoutDialog';
import { MenuIcon, type MENU_ICONS } from './MenuIcon';
import { MobileMenu } from './MobileMenu';
import { mobileMenuItemClass } from './mobileMenuStyles';
import { UserMenu } from './UserMenu';

type NavItem = {
  label: string;
  to: To;
  end?: boolean;
  /** A home-page section (`/#…`): never marked as the current page. */
  isSection?: boolean;
  /** Shown only to logged-in members. */
  membersOnly?: boolean;
  /** Left out of the mobile menu, whose member links already have it. */
  desktopOnly?: boolean;
  /** Icon of the row in the mobile menu. */
  icon?: keyof typeof MENU_ICONS;
};

/**
 * One list for desktop and the mobile menu. Every member is both provider and receiver,
 * so there are no role-specific items.
 */
const NAV: NavItem[] = [
  { label: 'الرئيسية', to: ROUTES.home, end: true, icon: 'home' },
  { label: 'استكشف المهارات', to: ROUTES.skills, icon: 'explore' },
  {
    label: 'كيف نعمل',
    to: { pathname: ROUTES.home, hash: ROUTES.homeSections.howItWorks },
    isSection: true,
    icon: 'howItWorks',
  },
  { label: 'ملفي الشخصي', to: ROUTES.profile, end: true, membersOnly: true, desktopOnly: true },
];

// Inactive links keep a transparent border, so the active underline never changes the height.
const navLinkClass = 'flex h-10 items-center border-b px-3 py-2 text-lg transition-colors';

/**
 * The active link is bold, and bold text is wider. An invisible bold copy in the same grid cell
 * reserves the bold width in every state, so switching the active link never moves its neighbors.
 */
function NavLabel({ children }: { children: string }) {
  return (
    <span className="grid text-center">
      <span className="col-start-1 row-start-1">{children}</span>
      <span aria-hidden="true" className="invisible col-start-1 row-start-1 font-bold">
        {children}
      </span>
    </span>
  );
}
const idleClass = 'border-transparent hover:text-primary';
const buttonClass =
  'inline-flex h-12 items-center justify-center rounded-xl px-4 text-lg font-bold transition-colors';

/** Shared header of every public page (from the home page design). */
export function SiteHeader() {
  // `isLoading`: a stored token is being checked (`GET /me`). No token → idle, not loading.
  const { data: user, isLoading: sessionLoading } = useCurrentUser();
  // Polled every 60 s and on window focus, only while someone is logged in.
  const unreadCount = useUnreadNotificationsCount({ enabled: Boolean(user) });
  const hasUnreadNotifications = Boolean(unreadCount);
  const [menuOpen, setMenuOpen] = useState(false);
  const hidden = useHideOnScroll();
  // The logout dialog lives here, not in the menus: they unmount as soon as `me` is cleared.
  const [logoutOpen, setLogoutOpen] = useState(false);
  const close = () => setMenuOpen(false);
  const askLogout = () => setLogoutOpen(true);
  // From the mobile drawer: close it first, so the confirmation isn't stacked on another modal.
  const askLogoutFromMenu = () => {
    close();
    askLogout();
  };

  // Desktop: underlined tabs. Mobile: full-width rows, the current page as a tinted pill.
  const navLinks = (mobile: boolean) =>
    NAV.filter((item) => (!item.membersOnly || user) && !(mobile && item.desktopOnly)).map(
      (item) => {
        const label = mobile ? (
          <>
            {item.icon && <MenuIcon name={item.icon} />}
            {item.label}
          </>
        ) : (
          <NavLabel>{item.label}</NavLabel>
        );
        const idle = mobile
          ? cn(mobileMenuItemClass, 'hover:bg-accent')
          : cn(navLinkClass, idleClass);
        return item.isSection ? (
          <Link key={item.label} to={item.to} onClick={close} className={idle}>
            {label}
          </Link>
        ) : (
          <NavLink
            key={item.label}
            to={item.to}
            end={item.end}
            onClick={close}
            className={({ isActive }) => {
              if (!isActive) return idle;
              return mobile
                ? cn(mobileMenuItemClass, 'bg-accent font-bold text-primary')
                : cn(navLinkClass, 'border-secondary font-bold');
            }}
          >
            {label}
          </NavLink>
        );
      },
    );

  // On the notifications page itself the bell stays tinted, like the current tab.
  const bellLink = (
    <NavLink
      to={ROUTES.notifications}
      onClick={close}
      aria-label={hasUnreadNotifications ? 'الإشعارات، توجد إشعارات غير مقروءة' : 'الإشعارات'}
      className={({ isActive }) => cn(headerIconButtonClass, isActive && 'bg-accent')}
    >
      <img src={hasUnreadNotifications ? unreadBellUrl : bellUrl} alt="" className="size-6" />
    </NavLink>
  );

  const actions = sessionLoading ? (
    // Neutral placeholder while the session is checked, instead of flashing «تسجيل دخول».
    <span role="status" aria-label="جارٍ التحقق من تسجيل الدخول" className="flex items-center gap-2">
      <Skeleton className="h-11 w-24 rounded-full" />
      <Skeleton className="size-11 rounded-full" />
      <Skeleton className="size-11 rounded-full" />
    </span>
  ) : user ? (
    // Balance · | · utilities · account (the account sits at the far end of the bar).
    <>
      <HeaderPoints onNavigate={close} className={headerPointsClass} />
      <span aria-hidden="true" className="mx-2 h-6 w-px bg-border" />
      <ThemeToggle className={headerIconButtonClass} />
      {bellLink}
      <UserMenu user={user} onLogout={askLogout} />
    </>
  ) : (
    <>
      <ThemeToggle className={headerIconButtonClass} />
      <Link
        to={ROUTES.login}
        onClick={close}
        className={cn(
          buttonClass,
          'ms-2 border border-foreground text-foreground hover:bg-accent light:border-primary light:text-primary',
        )}
      >
        تسجيل دخول
      </Link>
    </>
  );

  // Below `lg` the bar keeps one quick action at the end: the bell for members (its unread dot
  // stays visible without opening the menu), login for visitors. The rest lives in the menu.
  const mobileAction = sessionLoading ? (
    <Skeleton className="size-11 rounded-full" />
  ) : user ? (
    bellLink
  ) : (
    <Link
      to={ROUTES.login}
      onClick={close}
      className="inline-flex h-11 items-center justify-center rounded-xl border border-foreground px-4 text-base font-bold text-foreground transition-colors hover:bg-accent light:border-primary light:text-primary"
    >
      تسجيل دخول
    </Link>
  );

  return (
    // Slides away while scrolling down, back on the first scroll up. Never hidden with the menu
    // open or while a keyboard user is inside it. Translated only when hidden: any `translate`
    // makes the header the containing block of fixed children. The extra 24px clears the shadow.
    <header
      className={cn(
        'sticky top-0 z-40 rounded-b-[30px] bg-surface shadow-header transition-[translate] duration-drawer ease-out motion-reduce:transition-none',
        hidden && !menuOpen && '-translate-y-[calc(100%+24px)] has-focus-visible:translate-none',
      )}
    >
      {/* Desktop: 3 columns (1fr · auto · 1fr), so the nav stays centered whatever the side widths
          are (login buttons vs. points balance, loading vs. loaded). Below `lg`: menu button and
          logo at the start (the drawer opens from that edge), one quick action at the end. */}
      <div className="mx-auto flex h-[72px] max-w-[1440px] items-center gap-2 px-4 sm:px-6 lg:grid lg:h-[90px] lg:grid-cols-[1fr_auto_1fr] lg:px-10 xl:px-[121px]">
        <button
          type="button"
          aria-haspopup="dialog"
          aria-expanded={menuOpen}
          aria-label="فتح القائمة"
          // Phones: the balance lives in the menu, so gift coins fly to this button.
          {...{ [POINTS_FALLBACK_ATTR]: '' }}
          onClick={() => setMenuOpen(true)}
          className="-ms-2 inline-flex size-11 shrink-0 items-center justify-center rounded-xl text-foreground hover:bg-accent lg:hidden"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            className="size-6"
          >
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </button>

        <Link
          to={ROUTES.home}
          onClick={close}
          className="me-auto shrink-0 justify-self-start rounded-md lg:me-0"
        >
          <img
            src={logoOnDarkUrl}
            width={178}
            height={47}
            alt="SkillLoop — الرئيسية"
            className="h-[34px] w-auto lg:h-[47px] light:hidden"
          />
          <img
            src={logoOnLightUrl}
            width={178}
            height={47}
            alt="SkillLoop — الرئيسية"
            className="hidden h-[34px] w-auto lg:h-[47px] light:block"
          />
        </Link>

        <nav aria-label="القائمة الرئيسية" className="hidden items-center lg:flex">
          {navLinks(false)}
        </nav>

        <div className="hidden items-center gap-1 justify-self-end lg:flex">{actions}</div>

        <div className="flex items-center lg:hidden">{mobileAction}</div>
      </div>

      <MobileMenu
        open={menuOpen}
        user={user}
        sessionLoading={sessionLoading}
        nav={navLinks(true)}
        onClose={close}
        onLogout={askLogoutFromMenu}
      />
      <MemberLogoutDialog open={logoutOpen} onOpenChange={setLogoutOpen} onLoggedOut={close} />
    </header>
  );
}
