import { cn } from '@/shared/lib/cn';
import { WalletIcon } from './WalletIcon';

const STEPS = [
  { label: 'أُرسل الإثبات', status: 'done' },
  { label: 'قيد المراجعة', status: 'current' },
  { label: 'إضافة النقاط', status: 'next' },
] as const;

/** Where a Sham Cash proof is: sent, being reviewed, then points (only after verification). */
export function PaymentTimeline() {
  return (
    <ol
      aria-label="مراحل المراجعة"
      className="flex flex-col gap-3 rounded-xl bg-warning-muted px-4 py-3.5"
    >
      {STEPS.map((step) => (
        <li
          key={step.label}
          aria-current={step.status === 'current' ? 'step' : undefined}
          className="flex items-center gap-3 text-sm"
        >
          <span
            aria-hidden="true"
            className={cn(
              'flex size-5 shrink-0 items-center justify-center rounded-full',
              step.status === 'done' && 'bg-warning text-warning-foreground',
              step.status === 'current' && 'border-[6px] border-warning bg-surface-raised',
              step.status === 'next' && 'border-[1.5px] border-warning/50',
            )}
          >
            {step.status === 'done' && (
              <WalletIcon d="M20 6 9 17l-5-5" className="size-3 stroke-[3.5]" />
            )}
          </span>
          <span className={cn(step.status === 'next' ? 'text-muted-foreground' : 'font-bold')}>
            {step.label}
            <span className="sr-only">
              {step.status === 'done'
                ? ' (تمت)'
                : step.status === 'current'
                  ? ' (الحالية)'
                  : ' (لاحقاً)'}
            </span>
          </span>
        </li>
      ))}
    </ol>
  );
}
