import { Controller, useFormContext } from 'react-hook-form';
import { Select } from '@/shared/components/ui/Select';
import { Switch } from '@/shared/components/ui/Switch';
import { controlsOf, type SettingsFormValues } from '../lib/settingsForm';
import type { SettingField } from '../settings.fields';
import { SettingNumberInput } from './SettingNumberInput';

export type SettingFieldControlProps = { field: SettingField };

/** Picks the control for one setting from its `input` type in `settings.fields.ts`. */
export function SettingFieldControl({ field }: SettingFieldControlProps) {
  const { control: formControl } = useFormContext<SettingsFormValues>();
  const controls = controlsOf(field);
  const [first] = controls;
  const id = `setting-${first.name}`;

  if (field.input === 'switch' || field.input === 'select') {
    return (
      <div className="flex items-center justify-between gap-4 rounded-lg border bg-background px-4 py-3 sm:col-span-2">
        <div>
          <p id={`${id}-label`} className="text-sm font-medium">
            {field.label}
          </p>
          {field.hint && <p className="mt-0.5 text-[12px] text-muted-foreground">{field.hint}</p>}
        </div>
        <Controller
          name={first.name}
          control={formControl}
          render={({ field: rhf, fieldState }) =>
            field.input === 'switch' ? (
              <Switch
                id={id}
                aria-labelledby={`${id}-label`}
                checked={rhf.value === true}
                onCheckedChange={rhf.onChange}
                onBlur={rhf.onBlur}
                ref={rhf.ref}
              />
            ) : (
              <Select
                id={id}
                label={field.label}
                hideLabel
                options={(field.options ?? []).map((o) => ({
                  value: String(o.value),
                  label: o.label,
                }))}
                value={String(rhf.value)}
                onChange={rhf.onChange}
                onBlur={rhf.onBlur}
                ref={rhf.ref}
                error={fieldState.error?.message}
                className="w-36"
              />
            )
          }
        />
      </div>
    );
  }

  if (field.parts) {
    return (
      <fieldset className="flex flex-col gap-2 sm:col-span-2">
        <legend className="mb-2 text-sm font-medium">{field.label}</legend>
        <div className="grid grid-cols-3 gap-3">
          {controls.map((control) => (
            <SettingNumberInput key={control.name} control={control} compact />
          ))}
        </div>
      </fieldset>
    );
  }

  return <SettingNumberInput control={first} hint={field.hint} />;
}
