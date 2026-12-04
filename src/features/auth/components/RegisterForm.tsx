import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState, type FocusEvent } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { toApiError } from '@/shared/api/client';
import { Button } from '@/shared/components/ui/Button';
import { Input } from '@/shared/components/ui/Input';
import { Label } from '@/shared/components/ui/Label';
import { PasswordInput } from '@/shared/components/ui/PasswordInput';
import { PhoneInput } from '@/shared/components/ui/PhoneInput';
import { useDebounce } from '@/shared/hooks/useDebounce';
import { useRegister } from '../api/auth.queries';
import { authStrings, getAuthErrorMessage } from '../auth.strings';
import { markWelcomePending } from '../lib/welcomePending';
import { RegisterRequestSchema, type RegisterRequest } from '../schemas/auth.schema';

/** Form fields in screen order: the first one with a server error gets the focus. */
const FIELDS = ['fullName', 'email', 'phone', 'password', 'passwordConfirmation'] as const;
type Field = (typeof FIELDS)[number];

/** Error codes that belong to one field, used when the server sends no `details` for it. */
const CODE_FIELD: Partial<Record<string, Field>> = {
  EMAIL_TAKEN: 'email',
  PHONE_TAKEN: 'phone',
};

const t = authStrings.register;

/** Pause in typing before the confirmation is compared with the password. */
const CONFIRMATION_CHECK_DELAY = 200;

/** On success, the auth guard routes the new session based on the returned user. */
export function RegisterForm() {
  const registerMutation = useRegister();
  const [formError, setFormError] = useState<string>();
  const {
    register,
    control,
    handleSubmit,
    setError,
    trigger,
    formState: { errors },
  } = useForm<RegisterRequest>({
    resolver: zodResolver(RegisterRequestSchema),
    defaultValues: { fullName: '', email: '', phone: '', password: '', passwordConfirmation: '' },
  });

  // The confirmation appears only once the member starts typing a password.
  const password = useWatch({ control, name: 'password' });
  const showConfirmation = password.length > 0 || Boolean(errors.passwordConfirmation);

  // Compare the confirmation with the password while typing (200 ms after the last key, in either
  // field) instead of waiting for submit. An empty confirmation is left alone until submit.
  const confirmation = useWatch({ control, name: 'passwordConfirmation' });
  const settledPassword = useDebounce(password, CONFIRMATION_CHECK_DELAY);
  const settledConfirmation = useDebounce(confirmation, CONFIRMATION_CHECK_DELAY);
  useEffect(() => {
    if (settledConfirmation) void trigger('passwordConfirmation');
  }, [settledPassword, settledConfirmation, trigger]);

  /** Field errors go under their fields (first one focused); anything else to the alert box. */
  const showServerError = (cause: unknown) => {
    const error = toApiError(cause);
    const messages: Partial<Record<Field, string>> = {};
    for (const field of FIELDS) {
      if (error.fieldErrors[field]) messages[field] = error.fieldErrors[field];
    }
    const codeField = CODE_FIELD[error.code];
    if (codeField && !messages[codeField]) {
      messages[codeField] = getAuthErrorMessage(error.code, error.message);
    }

    const invalid = FIELDS.filter((field) => messages[field]);
    if (invalid.length === 0) {
      setFormError(getAuthErrorMessage(error.code, error.message));
      return;
    }
    invalid.forEach((field, i) => {
      setError(field, { type: 'server', message: messages[field] }, { shouldFocus: i === 0 });
    });
  };

  const onSubmit = (values: RegisterRequest) => {
    if (registerMutation.isPending) return;
    setFormError(undefined);
    registerMutation.mutate(values, {
      // Verified right away (the backend skips verification for now): the welcome gift waits on
      // the home page. Unverified sign-ups get it after verifying the email.
      onSuccess: ({ user }) => {
        if (user.emailVerified) markWelcomePending(user.id);
      },
      onError: showServerError,
    });
  };

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="register-full-name">{t.fullNameLabel}</Label>
        <Input
          id="register-full-name"
          autoComplete="name"
          error={errors.fullName?.message}
          {...register('fullName')}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="register-email">{authStrings.common.emailLabel}</Label>
        <Input
          id="register-email"
          type="email"
          dir="ltr"
          autoComplete="email"
          inputMode="email"
          spellCheck={false}
          error={errors.email?.message}
          {...register('email')}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="register-phone">{t.phoneLabel}</Label>
        <Controller
          name="phone"
          control={control}
          render={({ field, fieldState }) => (
            <PhoneInput {...field} id="register-phone" error={fieldState.error?.message} />
          )}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="register-password">{authStrings.common.passwordLabel}</Label>
        <PasswordInput
          id="register-password"
          autoComplete="new-password"
          hint={authStrings.common.passwordHint}
          error={errors.password?.message}
          {...register('password')}
        />
      </div>

      {showConfirmation && (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="register-password-confirmation">{t.passwordConfirmationLabel}</Label>
          <PasswordInput
            id="register-password-confirmation"
            autoComplete="new-password"
            error={errors.passwordConfirmation?.message}
            {...register('passwordConfirmation', {
              // Leaving the field checks it right away, without waiting for the debounce.
              onBlur: (event: FocusEvent<HTMLInputElement>) => {
                if (event.target.value) void trigger('passwordConfirmation');
              },
            })}
          />
        </div>
      )}

      {formError && (
        <div
          role="alert"
          className="rounded-lg border border-danger/40 bg-danger-muted px-4 py-3 text-sm text-danger"
        >
          {formError}
        </div>
      )}

      <Button type="submit" size="lg" isLoading={registerMutation.isPending} className="w-full">
        {t.submit}
      </Button>
    </form>
  );
}
