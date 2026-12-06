import { useFormContext, useWatch } from 'react-hook-form';
import { cn } from '@/shared/lib/cn';
import { WIZARD_TYPES } from '../lib/serviceWizard';
import type { ServiceFormValues } from '../schemas/service-form.schema';
import type { ServiceType } from '../schemas/service.schema';
import { FactIcon } from './FactIcon';

export type ServiceTypeStepProps = {
  /** Editing: the type can't change after publishing (SRV-05). */
  locked: boolean;
  /** Picking a type moves on to the details (design). */
  onPicked: () => void;
};

/** Step 1 «ما نوع الخدمة؟»: «جلسة» or «منتج رقمي» as two cards. */
export function ServiceTypeStep({ locked, onPicked }: ServiceTypeStepProps) {
  const { control, setValue, formState } = useFormContext<ServiceFormValues>();
  const type = useWatch({ control, name: 'type' });

  const pick = (value: ServiceType) => {
    setValue('type', value, { shouldDirty: true, shouldValidate: true });
    onPicked();
  };

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h3 id="wizard-type-question" className="text-lg font-bold">
          ما نوع الخدمة؟
        </h3>
        <p className="text-sm text-muted-foreground">
          {locked
            ? 'لا يمكن تغيير النوع بعد نشر الخدمة.'
            : 'اختر النوع لتنتقل إلى التفاصيل مباشرة.'}
        </p>
      </div>
      <div
        role="radiogroup"
        aria-labelledby="wizard-type-question"
        aria-describedby="wizard-type-error"
        className="grid gap-3 sm:grid-cols-2"
      >
        {(Object.keys(WIZARD_TYPES) as ServiceType[]).map((value) => {
          const option = WIZARD_TYPES[value];
          const checked = type === value;
          return (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={checked}
              disabled={locked && !checked}
              onClick={() => pick(value)}
              className={cn(
                'flex flex-col items-start gap-2 rounded-xl border-[1.5px] p-4 text-start transition-colors focus-visible:ring-3 focus-visible:ring-primary/30 focus-visible:outline-none disabled:opacity-50',
                checked ? 'border-primary bg-accent' : 'border-border hover:border-primary/50',
              )}
            >
              <span
                className={cn(
                  'flex size-10 items-center justify-center rounded-xl',
                  checked ? 'bg-primary text-primary-foreground' : 'bg-accent text-primary',
                )}
              >
                <FactIcon name={option.icon} className="size-5" />
              </span>
              <b className="text-base">{option.label}</b>
              <span className="text-sm text-muted-foreground">{option.sub}</span>
              <span className="text-xs text-muted-foreground">{option.example}</span>
              <span className="text-xs font-semibold text-primary">السعر {option.unit}</span>
            </button>
          );
        })}
      </div>
      <p id="wizard-type-error" aria-live="polite" className="text-sm text-danger">
        {formState.errors.type && 'اختر نوع الخدمة لتكمل'}
      </p>
    </div>
  );
}
