import { useId } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toApiError } from '@/shared/api/client';
import { Button } from '@/shared/components/ui/Button';
import { Drawer } from '@/shared/components/ui/Drawer';
import { Input } from '@/shared/components/ui/Input';
import { Label } from '@/shared/components/ui/Label';
import { useOnlineStatus } from '@/shared/hooks/useOnlineStatus';
import { useToast } from '@/shared/hooks/useToast';
import { useSavePointPackage } from '../api/point-packages.queries';
import {
  PointPackageFormSchema,
  PointPackageUpdateSchema,
  type AdminPointPackage,
  type PointPackageFormValues,
} from '../point-package.schema';

type PointPackageEditorProps = { item: AdminPointPackage | null; onClose: () => void };

const fields = [
  { name: 'code', label: 'رمز الباقة', maxLength: 30, dir: 'ltr' },
  { name: 'nameAr', label: 'الاسم بالعربية', maxLength: 40, dir: 'rtl' },
  { name: 'nameEn', label: 'الاسم بالإنجليزية', maxLength: 40, dir: 'ltr' },
  { name: 'points', label: 'عدد النقاط', type: 'number', min: 1, dir: 'ltr' },
  { name: 'priceCents', label: 'السعر بأصغر وحدة نقدية', type: 'number', min: 1, dir: 'ltr' },
  { name: 'currency', label: 'رمز العملة', maxLength: 3, dir: 'ltr' },
  { name: 'sortOrder', label: 'الترتيب', type: 'number', dir: 'ltr' },
] as const;

export function PointPackageEditor({ item, onClose }: PointPackageEditorProps) {
  const id = useId();
  const mutation = useSavePointPackage();
  const online = useOnlineStatus();
  const toast = useToast();
  const form = useForm<PointPackageFormValues>({
    resolver: zodResolver(PointPackageFormSchema),
    defaultValues: item ?? {
      code: '',
      nameAr: '',
      nameEn: '',
      points: 1,
      priceCents: 1,
      currency: 'USD',
      sortOrder: 0,
      isActive: true,
    },
  });
  const { errors, dirtyFields, isDirty } = form.formState;

  const submit = form.handleSubmit(async (values) => {
    form.clearErrors('root.server');
    try {
      if (item) {
        const changed = Object.fromEntries(
          Object.entries(values).filter(
            ([name]) => dirtyFields[name as keyof PointPackageFormValues],
          ),
        );
        await mutation.mutateAsync({ id: item.id, body: PointPackageUpdateSchema.parse(changed) });
      } else {
        await mutation.mutateAsync({ body: values });
      }
      toast.success(item ? 'تم تحديث الباقة' : 'تم إنشاء الباقة');
      onClose();
    } catch (cause) {
      const error = toApiError(cause);
      const reported = fields.filter(({ name }) => error.fieldErrors[name]);
      reported.forEach(({ name }, index) =>
        form.setError(name, { message: error.fieldErrors[name] }, { shouldFocus: index === 0 }),
      );
      if (!reported.length) form.setError('root.server', { message: error.message });
    }
  });

  return (
    <Drawer
      open
      title={item ? 'تعديل باقة النقاط' : 'إضافة باقة نقاط'}
      dismissible={!mutation.isPending}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={mutation.isPending}>
            إلغاء
          </Button>
          <Button
            type="submit"
            form={id}
            isLoading={mutation.isPending}
            disabled={!online || (Boolean(item) && !isDirty)}
          >
            حفظ الباقة
          </Button>
        </>
      }
    >
      <form id={id} noValidate onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        {fields.map((field) => {
          const inputId = `${id}-${field.name}`;
          const number = 'type' in field;
          return (
            <div key={field.name} className="grid gap-1.5">
              <Label htmlFor={inputId}>{field.label}</Label>
              <Input
                id={inputId}
                dir={field.dir}
                type={number ? field.type : 'text'}
                maxLength={'maxLength' in field ? field.maxLength : undefined}
                min={'min' in field ? field.min : undefined}
                error={errors[field.name]?.message}
                {...form.register(field.name, { valueAsNumber: number })}
              />
            </div>
          );
        })}
        <label className="flex items-center gap-2">
          <input type="checkbox" className="size-4 accent-primary" {...form.register('isActive')} />
          باقة مفعّلة
        </label>
        {!online && (
          <p role="status" className="text-sm text-muted-foreground sm:col-span-2">
            يلزم اتصال بالإنترنت لحفظ الباقة.
          </p>
        )}
        {errors.root?.server && (
          <p role="alert" className="text-sm text-danger sm:col-span-2">
            {errors.root.server.message}
          </p>
        )}
      </form>
    </Drawer>
  );
}
