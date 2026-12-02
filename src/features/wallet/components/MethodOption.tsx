import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';
import { PAYMENT_METHODS } from '../lib/payments';
import type { PaymentMethod } from '../schemas/payment.schema';
import { MethodIcon } from './MethodIcon';
import { WalletIcon } from './WalletIcon';

export type MethodOptionProps = {
  method: PaymentMethod;
  selected: boolean;
  onSelect: (method: PaymentMethod) => void;
  disabled?: boolean;
  /** Text under the name, e.g. «تحويل من تطبيق شام كاش». */
  caption: ReactNode;
  /** «إضافة النقاط: فوراً» tone. */
  timing: { label: string; tone: 'success' | 'warning' };
  /** Explanation that opens when the option is selected. */
  detail: string;
};

/** One way to pay: a radio card. The check mark and the text carry the selection, not the colour alone. */
export function MethodOption({
  method,
  selected,
  onSelect,
  disabled,
  caption,
  timing,
  detail,
}: MethodOptionProps) {
  return (
    <label
      className={cn(
        'relative flex cursor-pointer flex-col rounded-[14px] transition-colors focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background',
        selected ? 'bg-accent ring-2 ring-primary' : 'bg-surface-raised ring-1 ring-border',
        disabled && 'cursor-not-allowed opacity-60',
      )}
    >
      <input
        type="radio"
        name="payment-method"
        value={method}
        checked={selected}
        disabled={disabled}
        onChange={() => onSelect(method)}
        className="peer sr-only"
      />
      <span className="flex items-center gap-3 p-4 sm:gap-4 sm:p-[18px]">
        <span
          aria-hidden="true"
          className={cn(
            'flex size-[22px] shrink-0 items-center justify-center rounded-full',
            selected ? 'bg-primary text-primary-foreground' : 'ring-[1.5px] ring-input ring-inset',
          )}
        >
          {selected && <WalletIcon d="M20 6 9 17l-5-5" className="size-3 stroke-[3.5]" />}
        </span>
        <MethodIcon method={method} />
        {/* Phones: the timing goes under the caption, so the name and caption keep the width. */}
        <span className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
          <span className="flex min-w-0 flex-1 flex-col gap-1">
            <b className="text-[17px]">{PAYMENT_METHODS[method].label}</b>
            <span className="text-[13px] text-muted-foreground">{caption}</span>
          </span>
          <span className="flex shrink-0 flex-wrap items-baseline gap-x-1.5 gap-y-0.5 sm:flex-col sm:items-end sm:text-end">
            <span className="text-xs text-muted-foreground sm:text-[11px]">إضافة النقاط</span>
            <b
              className={cn(
                'text-[13px]',
                timing.tone === 'success' ? 'text-success' : 'text-warning',
              )}
            >
              {timing.label}
            </b>
          </span>
        </span>
      </span>
      {selected && (
        <span className="mx-4 mb-4 rounded-[10px] bg-surface-raised px-3.5 py-3 text-[13px] leading-[1.7] sm:mx-[18px] sm:mb-[18px]">
          {detail}
        </span>
      )}
    </label>
  );
}
