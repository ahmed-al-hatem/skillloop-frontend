import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useSearchParams } from 'react-router';
import { toApiError } from '@/shared/api/client';
import { Button } from '@/shared/components/ui/Button';
import { Input } from '@/shared/components/ui/Input';
import { Label } from '@/shared/components/ui/Label';
import { PasswordInput } from '@/shared/components/ui/PasswordInput';
import { ROUTES } from '@/shared/constants/routes';
import { useLogin } from '../api/auth.queries';
import { authStrings, getAuthErrorMessage } from '../auth.strings';
import { LoginRequestSchema, type LoginRequest } from '../schemas/auth.schema';

const t = authStrings.login;
const FIELDS = ['email', 'password'] as const;
const isField = (name: string): name is (typeof FIELDS)[number] =>
  (FIELDS as readonly string[]).includes(name);

/**
 * `/login` (guest only). Email + password; the Figma phone field is gone (`LoginRequest`).
 * On success `useLogin` seeds `me`, and `RedirectIfAuthed` sends the member to `?next=`,
 * admins to the dashboard, members home.
 */
export function LoginPage() {
  const [params] = useSearchParams();
  const login = useLogin();
  const [serverError, setServerError] = useState<string | null>(null);
  const form = useForm<LoginRequest>({
    resolver: zodResolver(LoginRequestSchema),
    defaultValues: { email: '', password: '' },
  });
  const { errors } = form.formState;

  useEffect(() => {
    // Start fetching the lazy route while the guest reads the login form.
    // The router still handles a failed load if the guest follows the link.
    void import('./RegisterPage').catch(() => {});
  }, []);

  // Keep `?next=` when switching to register, so the member still lands where they wanted.
  const next = params.get('next');
  const registerTo = next ? `${ROUTES.register}?next=${encodeURIComponent(next)}` : ROUTES.register;

  const onSubmit = form.handleSubmit(async (values) => {
    setServerError(null);
    try {
      await login.mutateAsync(values);
    } catch (err) {
      const error = toApiError(err);
      const fields = Object.keys(error.fieldErrors).filter(isField);
      fields.forEach((field, i) =>
        form.setError(field, { message: error.fieldErrors[field] }, { shouldFocus: i === 0 }),
      );
      if (fields.length === 0) {
        setServerError(getAuthErrorMessage(error.code, error.message));
        // Wrong credentials: clear the password so the member types it again.
        if (error.code === 'INVALID_CREDENTIALS') form.resetField('password');
      }
    }
  });

  return (
    <>
      <title>{`${t.submit} · SkillLoop`}</title>
      <header className="mb-8 flex flex-col gap-2 text-center">
        <h1 className="text-2xl font-bold">{t.title}</h1>
        <p className="text-muted-foreground">{t.subtitle}</p>
      </header>

      <form noValidate onSubmit={onSubmit} className="flex flex-col gap-5">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="login-email">{authStrings.common.emailLabel}</Label>
          <Input
            id="login-email"
            type="email"
            dir="ltr"
            autoComplete="email"
            inputMode="email"
            placeholder={authStrings.common.emailPlaceholder}
            error={errors.email?.message}
            {...form.register('email')}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-baseline justify-between gap-2">
            <Label htmlFor="login-password">{authStrings.common.passwordLabel}</Label>
            <Link
              to={ROUTES.forgotPassword}
              // Taller touch target, kept inside the gap so it never covers the password field.
              className="relative text-sm font-medium text-primary after:absolute after:-inset-x-1 after:-inset-y-1.5 hover:underline"
            >
              {t.forgotPassword}
            </Link>
          </div>
          <PasswordInput
            id="login-password"
            autoComplete="current-password"
            error={errors.password?.message}
            {...form.register('password')}
          />
        </div>

        {serverError && (
          <p
            role="alert"
            className="rounded-md border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger"
          >
            {serverError}
          </p>
        )}

        <Button type="submit" size="lg" isLoading={login.isPending} className="w-full">
          {t.submit}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        {t.noAccount}{' '}
        <Link to={registerTo} className="font-medium text-primary hover:underline">
          {t.registerLink}
        </Link>
      </p>
    </>
  );
}
