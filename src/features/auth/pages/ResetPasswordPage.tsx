import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { ApiRequestError } from '@/shared/api/client';
import { ErrorState } from '@/shared/components/ErrorState';
import { Button } from '@/shared/components/ui/Button';
import { Label } from '@/shared/components/ui/Label';
import { PasswordInput } from '@/shared/components/ui/PasswordInput';
import { ROUTES } from '@/shared/constants/routes';
import { useToast } from '@/shared/hooks/useToast';
import { useResetPassword } from '../api/auth.queries';
import { authStrings, getAuthErrorMessage } from '../auth.strings';
import { BackToLoginLink } from '../components/BackToLoginLink';
import { ResetPasswordRequestSchema, type ResetPasswordRequest } from '../schemas/auth.schema';

const strings = authStrings.resetPassword;

/**
 * `/reset-password?token=rp_…` from the email link (`local-docs/api/email-links.md`, page 2).
 * The token is read once, kept only in memory and removed from the address bar; the backend
 * checks it on submit only, so an expired link shows up as `INVALID_TOKEN` after submitting.
 */
export function ResetPasswordPage() {
  const [params] = useSearchParams();
  const [token] = useState(() => params.get('token') ?? '');
  const navigate = useNavigate();
  const toast = useToast();
  const resetPassword = useResetPassword();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ResetPasswordRequest>({
    resolver: zodResolver(ResetPasswordRequestSchema),
    // The token is not a field: it rides along in the form values so the schema checks it too.
    defaultValues: { token, password: '', passwordConfirmation: '' },
  });

  // Keeps the token out of browser history, screenshots and the Referer header.
  useEffect(() => {
    if (window.location.search) {
      window.history.replaceState(window.history.state, '', window.location.pathname);
    }
  }, []);

  const onSubmit = handleSubmit((values) =>
    resetPassword.mutate(values, {
      onSuccess: () => {
        toast.success(strings.success);
        void navigate(ROUTES.login, { replace: true });
      },
      onError: (error) => {
        if (!(error instanceof ApiRequestError)) return;
        const fields = Object.entries(error.fieldErrors).filter(
          (entry): entry is ['password' | 'passwordConfirmation', string] =>
            entry[0] === 'password' || entry[0] === 'passwordConfirmation',
        );
        fields.forEach(([field, message], i) =>
          setError(field, { message }, { shouldFocus: i === 0 }),
        );
      },
    }),
  );

  const { error } = resetPassword;
  const apiError = error instanceof ApiRequestError ? error : undefined;
  const linkExpired = apiError?.code === 'INVALID_TOKEN' || Boolean(apiError?.fieldErrors.token);
  const formError =
    apiError && !linkExpired && Object.keys(apiError.fieldErrors).length === 0
      ? getAuthErrorMessage(apiError.code)
      : undefined;

  return (
    <>
      <title>{`${strings.pageTitle} · SkillLoop`}</title>
      <meta name="referrer" content="no-referrer" />
      {!token || linkExpired ? (
        <section className="flex flex-col items-center gap-4">
          <h1 className="sr-only">{strings.title}</h1>
          <ErrorState
            title={token ? strings.expiredTitle : strings.missingTitle}
            message={token ? strings.expired : strings.missingToken}
            className="p-0"
          />
          <Link
            to={ROUTES.forgotPassword}
            className="inline-flex h-12 w-full items-center justify-center rounded-md bg-primary px-6 font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            {strings.requestNewLink}
          </Link>
          <BackToLoginLink />
        </section>
      ) : (
        <section className="flex flex-col gap-6">
          <header className="flex flex-col gap-2 text-center">
            <h1 className="text-2xl font-bold">{strings.title}</h1>
            <p className="text-muted-foreground">{strings.subtitle}</p>
          </header>

          <form noValidate onSubmit={(e) => void onSubmit(e)} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="reset-password">{strings.passwordLabel}</Label>
              <PasswordInput
                id="reset-password"
                autoComplete="new-password"
                hint={authStrings.common.passwordHint}
                error={errors.password?.message}
                {...register('password')}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="reset-password-confirmation">
                {strings.passwordConfirmationLabel}
              </Label>
              <PasswordInput
                id="reset-password-confirmation"
                autoComplete="new-password"
                error={errors.passwordConfirmation?.message}
                {...register('passwordConfirmation')}
              />
            </div>
            {formError && (
              <p
                role="alert"
                className="rounded-md border border-danger/40 bg-danger-muted px-3 py-2 text-sm text-danger"
              >
                {formError}
              </p>
            )}
            <Button type="submit" size="lg" isLoading={resetPassword.isPending}>
              {strings.submit}
            </Button>
          </form>

          <BackToLoginLink />
        </section>
      )}
    </>
  );
}
