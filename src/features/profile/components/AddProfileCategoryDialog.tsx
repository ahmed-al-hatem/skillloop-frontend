import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { useCategories } from '@/features/categories';
import { toApiError } from '@/shared/api/client';
import { ErrorState } from '@/shared/components/ErrorState';
import { Button } from '@/shared/components/ui/Button';
import { Dialog } from '@/shared/components/ui/Dialog';
import { Input } from '@/shared/components/ui/Input';
import { Label } from '@/shared/components/ui/Label';
import { Select } from '@/shared/components/ui/Select';
import { useToast } from '@/shared/hooks/useToast';
import { useAddMyCategory } from '../api/profile.queries';
import { profileCategoryName } from '../lib/profileCategories';
import {
  AddProfileCategoryRequestSchema,
  type AddProfileCategoryRequest,
  type ProfileCategory,
} from '../schemas/profile.schema';

const ERRORS: Record<string, string> = {
  ALREADY_EXISTS: 'هذا التصنيف موجود في ملفك.',
  LIMIT_REACHED: 'وصلت إلى الحد الأقصى من التصنيفات في ملفك.',
  NOT_FOUND: 'هذا التصنيف غير متاح.',
};

export type AddProfileCategoryDialogProps = {
  items: readonly ProfileCategory[];
  onClose: () => void;
};

export function AddProfileCategoryDialog({ items, onClose }: AddProfileCategoryDialogProps) {
  const toast = useToast();
  const addCategory = useAddMyCategory();
  const categories = useCategories();
  const {
    control,
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<AddProfileCategoryRequest>({
    resolver: zodResolver(AddProfileCategoryRequestSchema),
    defaultValues: { categoryId: '' },
    shouldUnregister: true,
  });
  const categoryId = useWatch({ control, name: 'categoryId' });
  const isOther = Boolean(categories.data?.find((category) => category.id === categoryId)?.isOther);

  const options =
    categories.data?.map((category) => {
      const taken = !category.isOther && items.some((item) => item.category.id === category.id);
      return {
        value: category.id,
        label: taken ? `${category.nameAr} (مضافة)` : category.nameAr,
        disabled: taken,
      };
    }) ?? [];

  const onSubmit = (values: AddProfileCategoryRequest) => {
    if (isOther && !values.customName) {
      setError('customName', { message: 'اكتب اسم التصنيف' }, { shouldFocus: true });
      return;
    }
    addCategory.mutate(values, {
      onSuccess: (item) => {
        toast.success('أُضيف التصنيف', {
          description: `«${profileCategoryName(item)}» في ملفك.`,
        });
        onClose();
      },
      onError: (cause) => {
        const error = toApiError(cause);
        if (error.code === 'LIMIT_REACHED') {
          toast.error(ERRORS.LIMIT_REACHED);
          return;
        }
        const field = error.fieldErrors.customName || isOther ? 'customName' : 'categoryId';
        const message = ERRORS[error.code] ?? error.fieldErrors[field] ?? error.message;
        setError(field, { message }, { shouldFocus: true });
      },
    });
  };

  return (
    <Dialog
      open
      onOpenChange={(open) => !open && onClose()}
      title="أضف تصنيفاً"
      dismissible={!addCategory.isPending}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={addCategory.isPending}>
            إلغاء
          </Button>
          <Button
            type="submit"
            form="add-profile-category-form"
            isLoading={addCategory.isPending}
            disabled={!categories.data?.length}
          >
            أضف التصنيف
          </Button>
        </>
      }
    >
      <form
        id="add-profile-category-form"
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-5"
      >
        {categories.isError ? (
          <ErrorState
            error={categories.error}
            onRetry={() => void categories.refetch()}
            isRetrying={categories.isRefetching}
          />
        ) : (
          <Controller
            control={control}
            name="categoryId"
            render={({ field, fieldState }) => (
              <Select
                label="التصنيف"
                placeholder={categories.isPending ? 'جارٍ التحميل…' : 'اختر تصنيفاً'}
                options={options}
                value={field.value || undefined}
                onChange={field.onChange}
                onBlur={field.onBlur}
                error={fieldState.error?.message}
                disabled={!categories.data?.length}
              />
            )}
          />
        )}

        {isOther && (
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="profile-category-custom-name">
              اسم التصنيف <span className="text-danger">*</span>
            </Label>
            <Input
              id="profile-category-custom-name"
              placeholder="مثل: الخط العربي"
              className="bidi-plaintext"
              {...register('customName', {
                setValueAs: (value: string) => value.trim() || undefined,
              })}
              error={errors.customName?.message}
            />
            <p className="text-xs text-muted-foreground">
              يظهر في ملفك فوراً، وتراجعه الإدارة كتصنيف مقترح.
            </p>
          </div>
        )}
      </form>
    </Dialog>
  );
}
