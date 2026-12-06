import type { Me } from '@/features/auth';
import { useBuyPointsHref } from '@/features/wallet';
import { Avatar } from '@/shared/components/ui/Avatar';
import { DropdownMenu } from '@/shared/components/ui/DropdownMenu';
import { ROUTES } from '@/shared/constants/routes';
import { MenuIcon } from './MenuIcon';

export type UserMenuProps = {
  user: Me;
  /** Asks to log out. The confirmation dialog lives in the header, which outlasts this menu. */
  onLogout: () => void;
};

/**
 * Header account menu (desktop): the member's own pages, buying points (opens the packages
 * dialog over the current page) and logout.
 */
export function UserMenu({ user, onLogout }: UserMenuProps) {
  const buyHref = useBuyPointsHref();

  return (
    <DropdownMenu
      trigger={
        <Avatar name={user.fullName} src={user.photoUrl} size="md" className="size-10" decorative />
      }
      className="ms-1"
      triggerClassName="size-11 transition-colors duration-micro hover:bg-accent"
      triggerLabel={`قائمة الحساب: ${user.fullName}`}
      label="قائمة الحساب"
      header={
        <div className="flex flex-col gap-0.5">
          <p className="truncate text-sm font-bold">{user.fullName}</p>
          <p dir="ltr" className="truncate text-end text-xs text-muted-foreground">
            {user.email}
          </p>
        </div>
      }
      items={[
        {
          kind: 'link',
          label: 'ملفي الشخصي',
          to: ROUTES.profile,
          icon: <MenuIcon name="profile" />,
        },
        {
          kind: 'link',
          label: 'حجوزاتي',
          to: ROUTES.profileTab('bookings'),
          icon: <MenuIcon name="bookings" />,
        },
        {
          kind: 'link',
          label: 'محفظتي',
          to: ROUTES.profileTab('wallet'),
          icon: <MenuIcon name="wallet" />,
        },
        {
          kind: 'link',
          label: 'شراء نقاط',
          to: buyHref,
          icon: <MenuIcon name="buyPoints" />,
        },
        { kind: 'separator' },
        {
          kind: 'button',
          label: 'تسجيل الخروج',
          danger: true,
          onSelect: onLogout,
          icon: <MenuIcon name="logout" className="rtl:-scale-x-100" />,
        },
      ]}
    />
  );
}
