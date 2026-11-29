import { Link } from 'react-router';
import { ROUTES } from '@/shared/constants/routes';
import { authStrings } from '../auth.strings';

/** «العودة إلى تسجيل الدخول» under the password and email screens. */
export function BackToLoginLink() {
  return (
    <Link
      to={ROUTES.login}
      className="self-center text-sm font-medium text-primary underline-offset-4 hover:underline"
    >
      {authStrings.common.backToLogin}
    </Link>
  );
}
