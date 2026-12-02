import { useId } from 'react';

export type TermsCheckboxProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
};

/** The non-refundable terms. Required before any payment starts (`acceptTerms`). */
export function TermsCheckbox({ checked, onChange, disabled }: TermsCheckboxProps) {
  const id = useId();
  return (
    <label
      htmlFor={id}
      className="flex min-h-11 cursor-pointer items-start gap-3 text-sm leading-[1.7]"
    >
      <input
        id={id}
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-1 size-5 shrink-0 accent-primary"
      />
      <span>أوافق على شروط الشراء، وأعلم أن النقاط المشتراة غير قابلة للاسترداد.</span>
    </label>
  );
}
