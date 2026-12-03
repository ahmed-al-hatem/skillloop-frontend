import type { Me } from '@/features/auth';
import { useBuyPointsHref } from '@/features/wallet';
import { Avatar } from '@/shared/components/ui/Avatar';
import { DropdownMenu } from '@/shared/components/ui/DropdownMenu';
import { ROUTES } from '@/shared/constants/routes';
import { useLogoutToHome } from '../hooks/useLogoutToHome';

export type UserMenuProps = {
  user: Me;
};

/** Header account menu (desktop): the member's avatar opens profile, buy points and logout. */
export function UserMenu({ user }: UserMenuProps) {
  const logout = useLogoutToHome();
  const buyHref = useBuyPointsHref();

  return (
    <DropdownMenu
      trigger={<Avatar name={user.fullName} src={user.photoUrl} size="md" decorative />}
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
        { kind: 'link', label: 'ملفي الشخصي', to: ROUTES.profile },
        { kind: 'link', label: 'شراء نقاط', to: buyHref },
        { kind: 'separator' },
        { kind: 'button', label: 'تسجيل الخروج', danger: true, onSelect: () => void logout() },
      ]}
    />
  );
}
