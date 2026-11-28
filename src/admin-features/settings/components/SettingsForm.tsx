import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { ApiRequestError } from '@/shared/api/client';
import { useOnlineStatus } from '@/shared/hooks/useOnlineStatus';
import { useToast } from '@/shared/hooks/useToast';
import { useUpdateSettings } from '../api/settings.queries';
import {
  buildFormSchema,
  controlForServerField,
  toFormValues,
  toPatch,
  type SettingsFormValues,
} from '../lib/settingsForm';
import type { Settings } from '../schemas/settings.schema';
import { SETTING_SECTIONS, type SettingField } from '../settings.fields';
import { SettingFieldControl } from './SettingFieldControl';
import { SettingsSaveBar } from './SettingsSaveBar';

export type SettingsFormProps = { settings: Settings; fields: SettingField[] };

const sectionId = (id: string) => `settings-${id}`;

/**
 * Schema-driven settings form: one anchored section per `SETTING_SECTIONS` entry that has a
 * visible field, a side nav on wide screens, and a sticky save bar. Saves only changed keys.
 */
export function SettingsForm({ settings, fields }: SettingsFormProps) {
  const schema = useMemo(() => buildFormSchema(fields), [fields]);
  const form = useForm<SettingsFormValues>({
    resolver: zodResolver(schema),
    defaultValues: toFormValues(settings, fields),
    mode: 'onChange',
  });
  const { dirtyFields, errors } = form.formState;
  const dirtyNames = Object.keys(dirtyFields).filter((name) => dirtyFields[name]);
  const update = useUpdateSettings();
  const isOnline = useOnlineStatus();
  const toast = useToast();
  const sections = SETTING_SECTIONS.flatMap((section) => {
    const sectionFields = fields.filter((f) => f.section === section.id);
    return sectionFields.length ? [{ ...section, fields: sectionFields }] : [];
  });

  const onSubmit = form.handleSubmit((values) => {
    if (!isOnline) return;
    const count = dirtyNames.length;
    update.mutate(toPatch(fields, values, new Set(dirtyNames)), {
      onSuccess: (saved) => {
        form.reset(toFormValues(saved, fields));
        toast.success('تم حفظ الإعدادات', {
          description:
            count === 1
              ? 'تغيير واحد يُطبق على الإجراءات الجديدة فقط.'
              : `${count} تغييرات تُطبق على الإجراءات الجديدة فقط.`,
        });
      },
      onError: (error) => {
        let applied = 0;
        if (error instanceof ApiRequestError) {
          for (const [field, message] of Object.entries(error.fieldErrors)) {
            const control = controlForServerField(fields, field);
            if (!control) continue;
            form.setError(control.name, { message }, { shouldFocus: applied === 0 });
            applied += 1;
          }
        }
        toast.error('تعذّر حفظ الإعدادات', {
          description: applied > 0 ? 'راجع الحقول المظللة.' : error.message,
        });
      },
    });
  });

  return (
    <FormProvider {...form}>
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6">
        <div className="grid gap-6 lg:grid-cols-[13rem_1fr]">
          <nav aria-label="أقسام الإعدادات" className="hidden lg:block">
            <ul className="sticky top-4 flex flex-col gap-1">
              {sections.map((section) => (
                <li key={section.id}>
                  <a
                    href={`#${sectionId(section.id)}`}
                    className="block rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-accent hover:text-foreground"
                  >
                    {section.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex min-w-0 flex-col gap-5">
            {sections.map((section) => (
              <section
                key={section.id}
                id={sectionId(section.id)}
                aria-labelledby={`${sectionId(section.id)}-title`}
                className="scroll-mt-4 rounded-xl border bg-surface p-5"
              >
                <h2 id={`${sectionId(section.id)}-title`} className="mb-4 text-base font-semibold">
                  {section.title}
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  {section.fields.map((field) => (
                    <SettingFieldControl key={field.key} field={field} />
                  ))}
                </div>
              </section>
            ))}
            <p className="text-[13px] text-muted-foreground">
              القيم تُطبق على الإجراءات الجديدة فقط. الحجوزات والنزاعات الجارية تبقى على القيم
              السابقة.
            </p>
          </div>
        </div>
        <SettingsSaveBar
          dirtyCount={dirtyNames.length}
          errorCount={Object.keys(errors).length}
          isOnline={isOnline}
          isSaving={update.isPending}
          onDiscard={() => form.reset()}
        />
      </form>
    </FormProvider>
  );
}
