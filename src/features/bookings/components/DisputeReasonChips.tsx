import { cn } from '@/shared/lib/cn';
import { REASON_ICONS } from '../lib/dialogIcons';
import { DISPUTE_REASONS } from '../lib/disputeLabels';
import type { DisputeReason } from '../schemas/review-dispute.schema';
import { DuoIcon } from './DuoIcon';

export type DisputeReasonChipsProps = {
  name: string;
  /** Id of the visible label («سبب النزاع»). */
  labelId: string;
  value: DisputeReason | undefined;
  onChange: (value: DisputeReason) => void;
  onBlur: () => void;
  errorId?: string;
  invalid?: boolean;
};

/** The dispute reasons as chips: native radios under the hood, so arrows and Tab work as usual. */
export function DisputeReasonChips({
  name,
  labelId,
  value,
  onChange,
  onBlur,
  errorId,
  invalid,
}: DisputeReasonChipsProps) {
  return (
    <div
      role="radiogroup"
      aria-labelledby={labelId}
      aria-describedby={errorId}
      aria-invalid={invalid || undefined}
      className="flex flex-wrap gap-2"
    >
      {DISPUTE_REASONS.map((r) => {
        const on = value === r.value;
        return (
          <label
            key={r.value}
            className={cn(
              'flex h-[38px] cursor-pointer items-center gap-1.5 rounded-full border px-3 text-[13px] font-semibold transition-colors',
              'has-focus-visible:ring-2 has-focus-visible:ring-ring',
              on
                ? 'border-primary bg-accent text-primary'
                : 'border-primary/25 bg-surface text-soft-foreground hover:bg-accent/60',
              invalid && !value && 'border-danger/60',
            )}
          >
            <input
              type="radio"
              name={name}
              value={r.value}
              checked={on}
              onChange={() => onChange(r.value)}
              onBlur={onBlur}
              className="sr-only"
            />
            <DuoIcon icon={REASON_ICONS[r.value]} />
            {r.label}
          </label>
        );
      })}
    </div>
  );
}
