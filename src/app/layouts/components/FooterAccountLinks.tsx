import { Link } from 'react-router';
import { useCurrentUser, useLogout } from '@/features/auth';
import { ROUTES } from '@/shared/constants/routes';

const linkClass = 'text-foreground transition-colors hover:text-primary';

/**
 * "حسابك" links, based on login state. Every member can both offer and book services,
 * so "اعرض خدمتك" is for everyone (visitors are sent to sign up first).
 */
export function FooterAccountLinks() {
  const { data: user } = useCurrentUser();
  const logout = useLogout();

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
        <button
          type="button"
          disabled={logout.isPending}
          // Full page load after logout: `useLogout` empties the query cache, but components
          // already on screen (like the header) would keep showing the old user until re-render.
          onClick={() =>
            logout.mutate(undefined, { onSettled: () => window.location.assign(ROUTES.home) })
          }
          className={`${linkClass} disabled:opacity-50`}
        >
          تسجيل الخروج
        </button>
      </li>
    </>
  );
}
