import { cn } from '@/shared/lib/cn';
import { WIZARD_STEPS } from '../lib/serviceWizard';

export type WizardStepperProps = {
  /** 1-based current step. */
  step: number;
  /** Highest step the member may jump to. */
  reachable: number;
  onStepChange: (step: number) => void;
};

/** «النوع · التفاصيل · السعر» progress of the service wizard; reached steps are clickable. */
export function WizardStepper({ step, reachable, onStepChange }: WizardStepperProps) {
  return (
    <ol aria-label="خطوات إضافة الخدمة" className="grid grid-cols-3 gap-2">
      {WIZARD_STEPS.map((label, i) => {
        const n = i + 1;
        const current = n === step;
        const canGo = n <= reachable && !current;
        return (
          <li key={label}>
            <button
              type="button"
              onClick={() => canGo && onStepChange(n)}
              aria-current={current ? 'step' : undefined}
              disabled={!canGo && !current}
              className={cn(
                'flex w-full flex-col items-start gap-1.5 text-start disabled:cursor-default',
                canGo && 'cursor-pointer',
              )}
            >
              <span
                aria-hidden="true"
                className={cn('h-1 w-full rounded-full', n <= step ? 'bg-primary' : 'bg-muted')}
              />
              <span className="text-xs text-muted-foreground">الخطوة {n}</span>
              <span
                className={cn(
                  'text-sm',
                  n <= step ? 'font-semibold text-foreground' : 'text-muted-foreground',
                )}
              >
                {label}
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
