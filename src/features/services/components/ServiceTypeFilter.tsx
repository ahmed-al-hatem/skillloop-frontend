import { useId } from 'react';
import { cn } from '@/shared/lib/cn';
import { SERVICE_TYPE_FILTER_LABELS } from '../lib/serviceLabels';
import { ServiceTypeSchema, type ServiceType } from '../schemas/service.schema';

const OPTIONS: { value: ServiceType | undefined; label: string }[] = [
  { value: undefined, label: 'الكل' },
  ...ServiceTypeSchema.options.map((value) => ({
    value,
    label: SERVICE_TYPE_FILTER_LABELS[value],
  })),
];

export type ServiceTypeFilterProps = {
  value: ServiceType | undefined;
  onChange: (value: ServiceType | undefined) => void;
  className?: string;
};

/** Segmented "نوع الخدمة" filter (`GET /services?type=`). Native radios: arrow keys work. */
export function ServiceTypeFilter({ value, onChange, className }: ServiceTypeFilterProps) {
  const name = useId();

  return (
    <fieldset className={cn('min-w-0', className)}>
      <legend className="sr-only">نوع الخدمة</legend>
      <div className="flex h-12 rounded-[14px] border border-input bg-band p-1">
        {OPTIONS.map((option) => {
          const checked = option.value === value;
          return (
            <label
              key={option.label}
              className={cn(
                'relative flex flex-1 cursor-pointer items-center justify-center rounded-[10px] px-2 text-sm whitespace-nowrap sm:px-3 sm:text-base',
                'transition-colors duration-micro has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-primary/40',
                checked
                  ? 'bg-surface-raised font-bold text-primary shadow-service'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              <input
                type="radio"
                name={name}
                checked={checked}
                onChange={() => onChange(option.value)}
                className="sr-only"
              />
              {option.label}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
