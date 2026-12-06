import { Link, useSearchParams } from 'react-router';
import { ROUTES } from '@/shared/constants/routes';
import { withNext } from '@/shared/lib/next';
import { authStrings } from '../auth.strings';
import { RegisterForm } from '../components/RegisterForm';

const t = authStrings.register;

/** `/register` (guest only). Unverified sign-ups continue to `/check-email`. */
export function RegisterPage() {
  const [params] = useSearchParams();
  const next = params.get('next');

  return (
    <div className="flex flex-col gap-5">
      <title>{`${t.submit} · SkillLoop`}</title>
      <header className="flex flex-col gap-2 text-center">
        <h1 className="text-2xl font-bold">{t.title}</h1>
        <p className="text-muted-foreground">{t.subtitle}</p>
      </header>

      <RegisterForm />

      <p className="text-center text-sm text-muted-foreground">
        {t.haveAccount}{' '}
        <Link
          to={next ? withNext(ROUTES.login, next) : ROUTES.login}
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          {t.loginLink}
        </Link>
      </p>
    </div>
  );
}
