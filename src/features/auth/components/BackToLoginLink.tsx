import { Link } from 'react-router';
import { ROUTES } from '@/shared/constants/routes';
import { authStrings } from '../auth.strings';

/** «العودة إلى تسجيل الدخول» under the password and email screens. */
export function BackToLoginLink() {
  return (
    <Link
      to={ROUTES.login}
      // `after:` gives the 20px-tall link a 44px touch target without adding space around it.
      className="relative self-center text-sm font-medium text-primary underline-offset-4 after:absolute after:inset-x-0 after:-inset-y-3 hover:underline"
    >
      {authStrings.common.backToLogin}
    </Link>
  );
}
