import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { useCategories } from '@/features/categories';
import { toApiError } from '@/shared/api/client';
import { DiscardChangesDialog } from '@/shared/components/DiscardChangesDialog';
import { Button } from '@/shared/components/ui/Button';
import { Dialog } from '@/shared/components/ui/Dialog';
import { Input } from '@/shared/components/ui/Input';
import { Label } from '@/shared/components/ui/Label';
import { RadioCardGroup } from '@/shared/components/ui/RadioCardGroup';
import { Select } from '@/shared/components/ui/Select';
import { useDiscardGuard } from '@/shared/hooks/useDiscardGuard';
import { useToast } from '@/shared/hooks/useToast';
import { useAddMySkill } from '../api/profile.queries';
import type { Skill, SkillKind } from '../schemas/profile.schema';
import { AddSkillRequestSchema, type AddSkillRequest } from '../schemas/skill.schema';

const KIND_LABELS: Record<SkillKind, string> = { OFFER: 'أقدّم', LEARN: 'أتعلّم' };

const ERRORS: Record<string, string> = {
  ALREADY_EXISTS: 'هذه المهارة موجودة في قائمتك.',
  LIMIT_REACHED: 'وصلت إلى الحد الأقصى من المهارات لهذا النوع.',
};

export type AddSkillDialogProps = {
  initialKind: SkillKind;
  /** My current skills: a category already used for a kind can't be picked again. */
  skills: readonly Skill[];
  onClose: () => void;
};

/**
 * «أضف مهارة» (design `ProfileMe`): the kind («أقدّمها» / «أريد تعلّمها»), a category, and for
 * «أخرى» a name (2–50), which the admins review as a suggested category (CAT-04).
 */
export function AddSkillDialog({ initialKind, skills, onClose }: AddSkillDialogProps) {
  const toast = useToast();
  const addSkill = useAddMySkill();
  const categories = useCategories();
  const {
    control,
    register,
    handleSubmit,
    setError,
    setValue,
    formState: { errors, isDirty },
  } = useForm<AddSkillRequest>({
    resolver: zodResolver(AddSkillRequestSchema),
    defaultValues: { kind: initialKind, categoryId: '', customName: undefined },
  });
  const kind = useWatch({ control, name: 'kind' });
  const categoryId = useWatch({ control, name: 'categoryId' });
  const isOther = Boolean(categories.data?.find((c) => c.id === categoryId)?.isOther);

  const used = (id: string) =>
    skills.some((skill) => skill.kind === kind && skill.category.id === id && !skill.customName);
  const options =
    categories.data?.map((category) => {
      const taken = !category.isOther && used(category.id);
      return {
        value: category.id,
        label: taken ? `${category.nameAr} (مضافة)` : category.nameAr,
        disabled: taken,
      };
    }) ?? [];

  const onSubmit = (values: AddSkillRequest) => {
    if (isOther && !values.customName) {
      setError('customName', { message: 'اكتب اسم المهارة' }, { shouldFocus: true });
      return;
    }
    const body = { ...values, customName: isOther ? values.customName || undefined : undefined };
    addSkill.mutate(body, {
      onSuccess: (skill) => {
        toast.success('أُضيفت المهارة', {
          description: `«${skill.customName ?? skill.category.nameAr}» في قائمة «${KIND_LABELS[skill.kind]}».`,
        });
        onClose();
      },
      onError: (cause) => {
        const error = toApiError(cause);
        const message = ERRORS[error.code] ?? error.fieldErrors.customName ?? error.message;
        // For «أخرى» the name is what clashes; otherwise the category.
        const field = error.fieldErrors.customName || isOther ? 'customName' : 'categoryId';
        setError(field, { message }, { shouldFocus: true });
      },
    });
  };

  const guard = useDiscardGuard({ isDirty: isDirty, isBusy: addSkill.isPending, onClose });

  return (
    <>
      <Dialog
        open
        onOpenChange={(open) => !open && guard.requestClose()}
        title="أضف مهارة"
        dismissible={!addSkill.isPending}
        footer={
          <>
            <Button variant="outline" onClick={guard.requestClose} disabled={addSkill.isPending}>
              إلغاء
            </Button>
            <Button type="submit" form="add-skill-form" isLoading={addSkill.isPending}>
              أضف المهارة
            </Button>
          </>
        }
      >
        <form
          id="add-skill-form"
          noValidate
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-5"
        >
          <Controller
            control={control}
            name="kind"
            render={({ field }) => (
              <RadioCardGroup
                name="skill-kind"
                legend="نوع المهارة"
                value={field.value}
                onValueChange={(value) => {
                  field.onChange(value);
                  setValue('categoryId', '');
                }}
                options={[
                  {
                    value: 'OFFER',
                    label: 'أقدّمها',
                    description: 'أستطيع تعليمها أو تنفيذها لغيري',
                  },
                  { value: 'LEARN', label: 'أريد تعلّمها', description: 'أبحث عمّن يعلّمني إياها' },
                ]}
              />
            )}
          />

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
                disabled={!categories.data}
              />
            )}
          />

          {isOther && (
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="skill-custom-name">
                اسم المهارة <span className="text-danger">*</span>
              </Label>
              <Input
                id="skill-custom-name"
                placeholder="مثل: الخط العربي"
                className="bidi-plaintext"
                {...register('customName')}
                error={errors.customName?.message}
              />
              <p className="text-xs text-muted-foreground">
                تظهر في ملفك فوراً، وتراجعها الإدارة كتصنيف مقترح.
              </p>
            </div>
          )}
        </form>
      </Dialog>
      <DiscardChangesDialog
        open={guard.confirmOpen}
        onOpenChange={guard.setConfirmOpen}
        onDiscard={guard.discard}
      />
    </>
  );
}
