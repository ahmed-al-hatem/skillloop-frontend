import { useFormContext, useFormState } from 'react-hook-form';
import { Input } from '@/shared/components/ui/Input';
import { Label } from '@/shared/components/ui/Label';
import { cn } from '@/shared/lib/cn';
import type { SettingControl, SettingsFormValues } from '../lib/settingsForm';

export type SettingNumberInputProps = {
  control: SettingControl;
  hint?: string;
  /** Multiplier parts use a smaller label under the group's legend. */
  compact?: boolean;
};

/** Number box with its unit at the end. A changed value is tinted, like the artboard. */
export function SettingNumberInput({ control, hint, compact = false }: SettingNumberInputProps) {
  const { register } = useFormContext<SettingsFormValues>();
  const { errors, dirtyFields } = useFormState<SettingsFormValues>({ name: control.name });
  const id = `setting-${control.name}`;
  const error = errors[control.name]?.message;
  const isDirty = Boolean(dirtyFields[control.name]);
  const { unit, input } = control.field;
  const describedBy = [error && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(' ');

  return (
    <div className="flex flex-col gap-1.5">
      <Label
        htmlFor={id}
        className={cn(compact && 'text-[13px] font-normal text-muted-foreground')}
      >
        {control.label}
      </Label>
      <div className="relative">
        <Input
          id={id}
          inputMode={input === 'decimal' ? 'decimal' : 'numeric'}
          autoComplete="off"
          error={error}
          aria-describedby={describedBy || undefined}
          className={cn(
            unit && (unit.length <= 2 ? 'pe-8' : 'pe-16'),
            !error && isDirty && 'border-primary bg-primary/10',
          )}
          {...register(control.name)}
        />
        {unit && (
          <span className="pointer-events-none absolute end-3 top-0 flex h-10 items-center text-[13px] text-muted-foreground">
            {unit}
          </span>
        )}
      </div>
      {hint && !error && (
        <p id={`${id}-hint`} className="text-[12px] text-muted-foreground">
          {hint}
        </p>
      )}
    </div>
  );
}
