import { useId, useState, type ComponentProps } from 'react';
import { cn } from '@/shared/lib/cn';

export type PasswordInputProps = Omit<ComponentProps<'input'>, 'type'> & {
  /** Validation message (e.g. from react-hook-form `errors.password?.message`). */
  error?: string;
  /** Rule shown under the field, e.g. «8 أحرف على الأقل، فيها حرف ورقم». */
  hint?: string;
};

/**
 * Password field with a show/hide button.
 * Pass `autoComplete="current-password"` (login) or `"new-password"` (register, reset).
 * Works with react-hook-form: `<PasswordInput {...register('password')} error={errors.password?.message} />`.
 */
export function PasswordInput({ className, error, hint, id, ...props }: PasswordInputProps) {
  const [visible, setVisible] = useState(false);
  const autoId = useId();
  const inputId = id ?? autoId;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined;

  return (
    <div className="flex flex-col gap-1">
      {/* `data-password-field`: the auth logo shuts its eyes while this field or its button has focus. */}
      <div className="relative" data-password-field>
        <input
          id={inputId}
          type={visible ? 'text' : 'password'}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            'h-10 w-full rounded-md border border-input bg-background ps-3 pe-11 text-start',
            'placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
            'disabled:cursor-not-allowed disabled:opacity-50',
            // Edge/IE draw their own reveal eye inside password fields; hide it so only our button shows.
            '[&::-ms-clear]:hidden [&::-ms-reveal]:hidden',
            error && 'border-danger',
            className,
          )}
          {...props}
        />
        <button
          type="button"
          aria-label={visible ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
          aria-pressed={visible}
          aria-controls={inputId}
          disabled={props.disabled}
          onClick={() => setVisible((v) => !v)}
          className={cn(
            'absolute inset-y-0 end-0 my-auto me-1 inline-flex size-8 items-center justify-center rounded-md text-muted-foreground',
            'transition-colors duration-micro hover:bg-accent hover:text-foreground',
            'focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:pointer-events-none',
          )}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="size-4.5"
          >
            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
            <circle cx="12" cy="12" r="3" />
            {visible && <path d="m3 3 18 18" />}
          </svg>
        </button>
      </div>
      {hint && (
        <p id={hintId} className="text-sm text-muted-foreground">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
