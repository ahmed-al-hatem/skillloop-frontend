import { Link, NavLink, type To } from 'react-router';
import { ROUTES } from '@/shared/constants/routes';
import { cn } from '@/shared/lib/cn';
import { MenuIcon, type MENU_ICONS } from './MenuIcon';
import { mobileMenuItemClass } from './mobileMenuStyles';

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
  { label: 'المهارات', to: ROUTES.skills, icon: 'explore' },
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
const idleClass = 'border-transparent hover:text-primary';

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

export type HeaderNavLinksProps = {
  /** Desktop: underlined tabs. Mobile: full-width rows, the current page as a tinted pill. */
  variant: 'desktop' | 'mobile';
  /** Adds the member-only links. */
  signedIn: boolean;
  /** Called on every click (closes the mobile menu). */
  onNavigate: () => void;
};

/** The main site links, for the header bar or the mobile menu. */
export function HeaderNavLinks({ variant, signedIn, onNavigate }: HeaderNavLinksProps) {
  const mobile = variant === 'mobile';
  const items = NAV.filter(
    (item) => (!item.membersOnly || signedIn) && !(mobile && item.desktopOnly),
  );
  const idle = mobile ? cn(mobileMenuItemClass, 'hover:bg-accent') : cn(navLinkClass, idleClass);

  return items.map((item) => {
    const label = mobile ? (
      <>
        {item.icon && <MenuIcon name={item.icon} />}
        {item.label}
      </>
    ) : (
      <NavLabel>{item.label}</NavLabel>
    );
    return item.isSection ? (
      <Link key={item.label} to={item.to} onClick={onNavigate} className={idle}>
        {label}
      </Link>
    ) : (
      <NavLink
        key={item.label}
        to={item.to}
        end={item.end}
        onClick={onNavigate}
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
  });
}
