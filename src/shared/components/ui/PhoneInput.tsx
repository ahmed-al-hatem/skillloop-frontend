import { useId, useState, type ChangeEvent, type ComponentProps } from 'react';
import { cn } from '@/shared/lib/cn';
import {
  DEFAULT_PHONE_COUNTRY,
  PHONE_COUNTRIES,
  normalizeDigits,
  parseE164,
  toE164,
  type PhoneCountryCode,
} from '@/shared/lib/phone';
import { CountryFlag } from './CountryFlag';
import { Select } from './Select';

export type PhoneInputProps = Omit<
  ComponentProps<'input'>,
  'type' | 'value' | 'defaultValue' | 'onChange'
> & {
  /** E.164 phone (`+962791234567`), or `''` when empty. */
  value: string;
  /** Called with the E.164 value on every change (`''` when the number is cleared). */
  onChange: (value: string) => void;
  /** Validation message (e.g. `fieldState.error?.message`). */
  error?: string;
};

// The LRM (U+200E) keeps `+962` after the Arabic name instead of showing `962+`.
const COUNTRY_OPTIONS = PHONE_COUNTRIES.map((c) => ({
  value: c.code,
  label: `${c.name} ‎+${c.dialCode}`,
  icon: <CountryFlag code={c.code} />,
}));

const dialCodeOf = (code: PhoneCountryCode) =>
  PHONE_COUNTRIES.find((c) => c.code === code)?.dialCode ?? '';

function stateFromValue(value: string) {
  const parsed = parseE164(value);
  return parsed ?? { country: DEFAULT_PHONE_COUNTRY, localNumber: normalizeDigits(value) };
}

/**
 * Country code + local number, always laid out left-to-right.
 * Emits E.164 and drops the local leading 0 (`0791234567` → `+962791234567`).
 * A pasted/autofilled `+962…` or `00962…` number picks its country automatically.
 * react-hook-form: `<Controller name="phone" render={({ field, fieldState }) => (
 *   <PhoneInput {...field} id="phone" error={fieldState.error?.message} />)} />`.
 */
export function PhoneInput({
  value,
  onChange,
  error,
  id,
  disabled,
  className,
  ...props
}: PhoneInputProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const errorId = error ? `${inputId}-error` : undefined;

  const [state, setState] = useState(() => stateFromValue(value));
  const [prevValue, setPrevValue] = useState(value);
  if (value !== prevValue) {
    setPrevValue(value);
    // Only an outside change (e.g. form reset) replaces what the user typed.
    if (value !== toE164(dialCodeOf(state.country), state.localNumber)) {
      setState(stateFromValue(value));
    }
  }

  const update = (country: PhoneCountryCode, localNumber: string) => {
    setState({ country, localNumber });
    onChange(toE164(dialCodeOf(country), localNumber));
  };

  const onNumberChange = (e: ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.trim();
    const digits = normalizeDigits(raw);
    if (/^(\+|00)/.test(raw)) {
      const parsed = parseE164(`+${digits.replace(/^00/, '')}`);
      if (parsed) return update(parsed.country, parsed.localNumber);
    }
    update(state.country, digits);
  };

  return (
    <div className="flex flex-col gap-1">
      <div dir="ltr" className="flex gap-2">
        <Select
          options={COUNTRY_OPTIONS}
          value={state.country}
          onChange={(country) => update(country, state.localNumber)}
          label="رمز الدولة"
          hideLabel
          id={`${inputId}-country`}
          disabled={disabled}
          // Narrower on phones so a full local number still fits beside it.
          className="w-36 shrink-0 sm:w-44"
        />
        <input
          id={inputId}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          maxLength={16}
          value={state.localNumber}
          onChange={onNumberChange}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={errorId}
          className={cn(
            'h-10 w-full min-w-0 rounded-md border border-input bg-background px-3 text-start font-latin',
            'placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
            'disabled:cursor-not-allowed disabled:opacity-50',
            error && 'border-danger',
            className,
          )}
          {...props}
        />
      </div>
      {error && (
        <p id={errorId} className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
