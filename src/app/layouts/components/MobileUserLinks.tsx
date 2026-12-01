import { Link } from 'react-router';
import { ROUTES } from '@/shared/constants/routes';
import { cn } from '@/shared/lib/cn';
import { useLogoutToHome } from '../hooks/useLogoutToHome';

const itemClass =
  'flex h-11 items-center rounded-lg px-3 text-start text-base transition-colors hover:bg-accent';

export type MobileUserLinksProps = {
  /** Closes the mobile menu. */
  onNavigate: () => void;
};

/** The account menu's items as plain links in the mobile menu (no dropdown inside a menu). */
export function MobileUserLinks({ onNavigate }: MobileUserLinksProps) {
  const logout = useLogoutToHome();

  return (
    <div className="mt-4 flex flex-col border-t pt-3">
      <Link to={ROUTES.profile} onClick={onNavigate} className={itemClass}>
        ملفي الشخصي
      </Link>
      <Link to={ROUTES.buyPoints} onClick={onNavigate} className={itemClass}>
        شراء نقاط
      </Link>
      <button
        type="button"
        onClick={() => {
          onNavigate();
          void logout();
        }}
        className={cn(itemClass, 'text-danger hover:bg-danger-muted')}
      >
        تسجيل الخروج
      </button>
    </div>
  );
}
