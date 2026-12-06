import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { ApiRequestError } from '@/shared/api/client';
import { Button } from '@/shared/components/ui/Button';
import { Input } from '@/shared/components/ui/Input';
import { Label } from '@/shared/components/ui/Label';
import { useForgotPassword } from '../api/auth.queries';
import { authStrings, getAuthErrorMessage } from '../auth.strings';
import { BackToLoginLink } from '../components/BackToLoginLink';
import { ForgotPasswordRequestSchema, type ForgotPasswordRequest } from '../schemas/auth.schema';

const strings = authStrings.forgotPassword;

/**
 * `/forgot-password`: asks for a reset link. The answer is the same whether or not the email has
 * an account (AUTH-11), so the success state never says the email exists.
 */
export function ForgotPasswordPage() {
  const forgotPassword = useForgotPassword();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ForgotPasswordRequest>({ resolver: zodResolver(ForgotPasswordRequestSchema) });

  const onSubmit = handleSubmit((values) =>
    forgotPassword.mutate(values, {
      onError: (error) => {
        if (error instanceof ApiRequestError && error.fieldErrors.email) {
          setError('email', { message: error.fieldErrors.email }, { shouldFocus: true });
        }
      },
    }),
  );

  const { error } = forgotPassword;
  const formError =
    error instanceof ApiRequestError && !error.fieldErrors.email
      ? getAuthErrorMessage(error.code)
      : undefined;

  if (forgotPassword.isSuccess) {
    return (
      <section className="flex flex-col gap-4 text-center">
        <title>{`${strings.pageTitle} · SkillLoop`}</title>
        <h1 className="text-2xl font-bold">{strings.sentTitle}</h1>
        <p role="status" className="leading-loose text-muted-foreground">
          {strings.sent}
        </p>
        <BackToLoginLink />
      </section>
    );
  }

  return (
    <section className="flex flex-col gap-6">
      <title>{`${strings.pageTitle} · SkillLoop`}</title>
      <header className="flex flex-col gap-2 text-center">
        <h1 className="text-2xl font-bold">{strings.title}</h1>
        <p className="text-muted-foreground">{strings.subtitle}</p>
      </header>

      <form noValidate onSubmit={(e) => void onSubmit(e)} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="forgot-email">{authStrings.common.emailLabel}</Label>
          <Input
            id="forgot-email"
            type="email"
            dir="ltr"
            autoComplete="email"
            placeholder={authStrings.common.emailPlaceholder}
            error={errors.email?.message}
            {...register('email')}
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
        <Button type="submit" size="lg" isLoading={forgotPassword.isPending}>
          {strings.submit}
        </Button>
      </form>

      <BackToLoginLink />
    </section>
  );
}
