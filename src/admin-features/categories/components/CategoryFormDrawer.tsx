import { useId, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toApiError } from '@/shared/api/client';
import { ConfirmDialog } from '@/shared/components/ConfirmDialog';
import { Button } from '@/shared/components/ui/Button';
import { Drawer } from '@/shared/components/ui/Drawer';
import { useOnlineStatus } from '@/shared/hooks/useOnlineStatus';
import { useToast } from '@/shared/hooks/useToast';
import { cn } from '@/shared/lib/cn';
import { useCreateCategory, useUpdateCategory } from '../api/categories.queries';
import {
  CATEGORY_FORM_FIELDS,
  CategoryFormSchema,
  toCreateBody,
  toFormValues,
  toUpdateBody,
  type CategoryFormField,
  type CategoryFormInput,
  type CategoryFormValues,
} from '../schemas/category-form.schema';
import type { Category } from '../schemas/category.schema';
import { CategoryFormFields } from './CategoryFormFields';

export type CategoryFormDrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The category to edit, or `null` to create one. Remount (`key`) on each open for a fresh form. */
  category: Category | null;
};

const isFormField = (field: string): field is CategoryFormField =>
  (CATEGORY_FORM_FIELDS as readonly string[]).includes(field);

/**
 * Create / edit a category in a side drawer (plan 6.2). Server `details[]` go next to their field,
 * a 409 (name taken) on the Arabic name. Closing with unsaved changes asks first.
 */
export function CategoryFormDrawer({ open, onOpenChange, category }: CategoryFormDrawerProps) {
  const formId = useId();
  const toast = useToast();
  const isOnline = useOnlineStatus();
  const create = useCreateCategory();
  const update = useUpdateCategory();
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  // Other errors go in the drawer: a toast would sit under the modal backdrop.
  const [serverError, setServerError] = useState<string | null>(null);
  const form = useForm<CategoryFormInput, unknown, CategoryFormValues>({
    resolver: zodResolver(CategoryFormSchema),
    mode: 'onTouched',
    defaultValues: toFormValues(category),
  });
  const { isValid, dirtyFields } = form.formState;
  // Per-field flags, not `isDirty`: empty number inputs read as NaN, which `isDirty` counts as a change.
  const changed = CATEGORY_FORM_FIELDS.filter((f) => dirtyFields[f]);
  const isDirty = changed.length > 0;
  const pending = create.isPending || update.isPending;
  const isNew = category === null;

  function requestClose(next: boolean) {
    if (next) return onOpenChange(true);
    if (isDirty) setConfirmDiscard(true);
    else onOpenChange(false);
  }

  const submit = form.handleSubmit(async (values) => {
    if (!isOnline) return;
    setServerError(null);
    try {
      const saved = isNew
        ? await create.mutateAsync(toCreateBody(values))
        : await update.mutateAsync({
            id: category.id,
            body: toUpdateBody(values, new Set(changed)),
          });
      toast.success(isNew ? `تمت إضافة «${saved.nameAr}»` : `تم حفظ «${saved.nameAr}»`, {
        description: 'التغييرات تُطبق على الخدمات الجديدة فقط.',
      });
      onOpenChange(false);
    } catch (err) {
      const error = toApiError(err);
      if (error.status === 409) {
        form.setError(
          'nameAr',
          { message: 'يوجد تصنيف بهذا الاسم (بالعربية أو الإنجليزية).' },
          { shouldFocus: true },
        );
        return;
      }
      const fields = Object.entries(error.fieldErrors).filter(([field]) => isFormField(field));
      fields.forEach(([field, message], i) =>
        form.setError(field as CategoryFormField, { message }, { shouldFocus: i === 0 }),
      );
      if (fields.length === 0) {
        setServerError(`${isNew ? 'تعذّرت إضافة التصنيف' : 'تعذّر حفظ التصنيف'}: ${error.message}`);
      }
    }
  });

  const status = !isOnline
    ? { text: 'لا يمكن الحفظ دون اتصال.', tone: 'text-warning' }
    : !isDirty
      ? { text: 'لا توجد تغييرات بعد', tone: 'text-muted-foreground' }
      : isValid
        ? { text: 'جاهز للحفظ', tone: 'text-success' }
        : { text: 'أكمل الحقول المطلوبة', tone: 'text-warning' };

  return (
    <>
      <Drawer
        open={open}
        onOpenChange={requestClose}
        dismissible={!pending}
        title={isNew ? 'تصنيف جديد' : `تعديل «${category.nameAr}»`}
        footer={
          <>
            <span role="status" className={cn('me-auto text-xs max-sm:basis-full', status.tone)}>
              {status.text}
            </span>
            <Button
              variant="outline"
              onClick={() => requestClose(false)}
              disabled={pending}
              className="h-11 rounded-[10px] px-[18px] font-semibold"
            >
              إلغاء
            </Button>
            <Button
              type="submit"
              form={formId}
              isLoading={pending}
              disabled={!isDirty || !isValid || !isOnline}
              className="h-11 rounded-[10px] px-[22px] font-bold"
            >
              {pending ? 'جارٍ الحفظ…' : isNew ? 'إضافة التصنيف' : 'حفظ التغييرات'}
            </Button>
          </>
        }
      >
        <FormProvider {...form}>
          <form id={formId} noValidate onSubmit={submit} className="flex flex-col gap-3">
            {serverError && (
              <p
                role="alert"
                className="rounded-lg border border-danger/40 bg-danger-muted px-3 py-2 text-[13px] text-danger"
              >
                {serverError}
              </p>
            )}
            <CategoryFormFields disabled={pending} isNew={isNew} />
          </form>
        </FormProvider>
      </Drawer>
      <ConfirmDialog
        open={confirmDiscard}
        onOpenChange={setConfirmDiscard}
        risk="medium"
        title="تجاهل التغييرات؟"
        effect="لم تُحفظ التغييرات على هذا التصنيف بعد، وستُفقد إذا أغلقت."
        cancelLabel="متابعة التعديل"
        confirmLabel="تجاهل وإغلاق"
        onConfirm={() => onOpenChange(false)}
      />
    </>
  );
}
