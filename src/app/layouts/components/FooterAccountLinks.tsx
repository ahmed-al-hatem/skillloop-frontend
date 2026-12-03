import { useState } from 'react';
import { Link } from 'react-router';
import { useCurrentUser } from '@/features/auth';
import { ROUTES } from '@/shared/constants/routes';
import { MemberLogoutDialog } from './MemberLogoutDialog';

const linkClass = 'text-foreground transition-colors hover:text-primary';

/**
 * "حسابك" links, based on login state. Every member can both offer and book services,
 * so "اعرض خدمتك" is for everyone (visitors are sent to sign up first).
 */
export function FooterAccountLinks() {
  const { data: user } = useCurrentUser();
  const [logoutOpen, setLogoutOpen] = useState(false);

  if (!user) {
    return (
      <>
        <li>
          <Link to={ROUTES.login} className={linkClass}>
            تسجيل الدخول
          </Link>
        </li>
        <li>
          <Link to={ROUTES.register} className={linkClass}>
            إنشاء حساب
          </Link>
        </li>
        <li>
          <Link to={ROUTES.register} className={linkClass}>
            اعرض خدمتك
          </Link>
        </li>
      </>
    );
  }

  return (
    <>
      <li>
        <Link to={ROUTES.profile} className={linkClass}>
          ملفي الشخصي
        </Link>
      </li>
      <li>
        <Link to={ROUTES.wallet} className={linkClass}>
          المحفظة
        </Link>
      </li>
      <li>
        <Link to={ROUTES.newService} className={linkClass}>
          اعرض خدمتك
        </Link>
      </li>
      <li>
        <button type="button" onClick={() => setLogoutOpen(true)} className={linkClass}>
          تسجيل الخروج
        </button>
        {/* Full page load after logout: `useLogout` empties the query cache, but components
            already on screen (like the header) would keep showing the old user until re-render. */}
        <MemberLogoutDialog open={logoutOpen} onOpenChange={setLogoutOpen} fullReload />
      </li>
    </>
  );
}
