import { z } from 'zod';
import type { Settings, SettingsUpdate } from '../schemas/settings.schema';
import { SETTING_FIELDS, type SettingField } from '../settings.fields';

/**
 * Glue between the settings API object and react-hook-form. Number boxes hold strings (so an
 * empty box can show "الحقل مطلوب"); switches hold booleans; selects hold the option as a string.
 */
export const SettingsFormValuesSchema = z.record(z.string(), z.union([z.string(), z.boolean()]));
export type SettingsFormValues = z.infer<typeof SettingsFormValuesSchema>;

/** One form control. Multipliers have one per part. */
export type SettingControl = { name: string; field: SettingField; part?: string; label: string };

/** react-hook-form reads dots as nesting, so the dotted setting keys become `__`. */
const toName = (path: string) => path.replaceAll('.', '__');

export function controlsOf(field: SettingField): SettingControl[] {
  if (!field.parts) return [{ name: toName(field.key), field, label: field.label }];
  return field.parts.map((p) => ({
    name: toName(`${field.key}.${p.name}`),
    field,
    part: p.name,
    label: p.label,
  }));
}

/** Only the configured keys the API actually sent (plan §10.1). */
export function visibleFields(settings: Settings): SettingField[] {
  return SETTING_FIELDS.filter((field) => settings[field.key] !== undefined);
}

function readValue(settings: Settings, control: SettingControl): unknown {
  const value: unknown = settings[control.field.key];
  if (control.part && value && typeof value === 'object') {
    return (value as Record<string, unknown>)[control.part];
  }
  return value;
}

export function toFormValues(settings: Settings, fields: SettingField[]): SettingsFormValues {
  const values: SettingsFormValues = {};
  for (const control of fields.flatMap(controlsOf)) {
    const value = readValue(settings, control);
    values[control.name] = control.field.input === 'switch' ? Boolean(value) : String(value);
  }
  return values;
}

function rangeMessage({ min, max, unit }: SettingField) {
  const suffix = unit ? ` ${unit}` : '';
  if (min !== undefined && max !== undefined) return `القيمة بين ${min} و${max}${suffix}`;
  if (min !== undefined) return `القيمة ${min}${suffix} أو أكثر`;
  return `القيمة ${max}${suffix} أو أقل`;
}

function numberRule(field: SettingField) {
  return z.string().superRefine((raw, ctx) => {
    const text = raw.trim();
    if (text === '') return ctx.addIssue({ code: 'custom', message: 'الحقل مطلوب' });
    const pattern = field.input === 'integer' ? /^-?\d+$/ : /^-?\d+(\.\d+)?$/;
    if (!pattern.test(text)) {
      const message = field.input === 'integer' ? 'أدخل رقماً صحيحاً' : 'أدخل رقماً';
      return ctx.addIssue({ code: 'custom', message });
    }
    const value = Number(text);
    if (
      (field.min !== undefined && value < field.min) ||
      (field.max !== undefined && value > field.max)
    ) {
      ctx.addIssue({ code: 'custom', message: rangeMessage(field) });
    }
  });
}

/**
 * Form schema built from the visible fields (for `zodResolver`). The keys are only known at
 * runtime, so it is typed as the generic form values.
 */
export function buildFormSchema(
  fields: SettingField[],
): z.ZodType<SettingsFormValues, SettingsFormValues> {
  const shape: Record<string, z.ZodType<string | boolean>> = {};
  for (const control of fields.flatMap(controlsOf)) {
    const { input } = control.field;
    shape[control.name] =
      input === 'switch'
        ? z.boolean()
        : input === 'select'
          ? z.string()
          : numberRule(control.field);
  }
  return z.object(shape) as unknown as z.ZodType<SettingsFormValues, SettingsFormValues>;
}

function fieldValue(field: SettingField, values: SettingsFormValues): unknown {
  const controls = controlsOf(field);
  if (field.parts) {
    return Object.fromEntries(controls.map((c) => [c.part, Number(values[c.name])]));
  }
  const value = values[controls[0].name];
  return typeof value === 'boolean' ? value : Number(value);
}

/** The PATCH body: only fields with a changed control. A multiplier is sent whole. */
export function toPatch(
  fields: SettingField[],
  values: SettingsFormValues,
  dirtyNames: ReadonlySet<string>,
): SettingsUpdate {
  const changed = fields.filter((field) => controlsOf(field).some((c) => dirtyNames.has(c.name)));
  return Object.fromEntries(changed.map((f) => [f.key, fieldValue(f, values)])) as SettingsUpdate;
}

/**
 * The form control for a backend `details[].field` ("booking.auto_complete_hours" or
 * "pricing.level_multiplier.EXPERT"). A whole-object error lands on its first part.
 */
export function controlForServerField(fields: SettingField[], serverField: string) {
  const controls = fields.flatMap(controlsOf);
  return (
    controls.find((c) => c.name === toName(serverField)) ??
    controls.find((c) => c.field.key === serverField)
  );
}

/** A value as the review dialog shows it: a number (LTR, with its unit) or a word. */
export type SettingDisplayValue = { number: string; unit?: string } | { word: string };

/** One changed control in the review dialog. Multipliers list each changed part. */
export type SettingChange = {
  name: string;
  label: string;
  before: SettingDisplayValue;
  after: SettingDisplayValue;
};

function displayValue(field: SettingField, value: string | boolean | undefined) {
  if (field.input === 'switch') return { word: value ? 'مفعّل' : 'متوقف' };
  if (field.input === 'select') {
    const option = field.options?.find((o) => String(o.value) === value);
    return option ? { word: option.label } : { number: String(value ?? '') };
  }
  const text = String(value ?? '').trim();
  // Symbols sit next to the number ("30%", "1.2×"); words follow it ("48 ساعة").
  if (field.unit === '%' || field.unit === '×') return { number: `${text}${field.unit}` };
  return { number: text, unit: field.unit };
}

/** What changed between the loaded values and the current ones, for the controls in `dirtyNames`. */
export function settingChanges(
  fields: SettingField[],
  before: SettingsFormValues,
  after: SettingsFormValues,
  dirtyNames: ReadonlySet<string>,
): SettingChange[] {
  return fields.flatMap(controlsOf).flatMap((control) => {
    if (!dirtyNames.has(control.name)) return [];
    const { field } = control;
    return [
      {
        name: control.name,
        label: control.part ? `${field.label} · ${control.label}` : field.label,
        before: displayValue(field, before[control.name]),
        after: displayValue(field, after[control.name]),
      },
    ];
  });
}
