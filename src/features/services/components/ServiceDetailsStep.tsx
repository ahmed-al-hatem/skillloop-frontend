import { Controller, useFormContext, useWatch } from 'react-hook-form';
import { useCategories } from '@/features/categories';
import { CharCounter } from '@/shared/components/ui/CharCounter';
import { Input } from '@/shared/components/ui/Input';
import { Label } from '@/shared/components/ui/Label';
import { RadioCardGroup } from '@/shared/components/ui/RadioCardGroup';
import { Select } from '@/shared/components/ui/Select';
import { Textarea } from '@/shared/components/ui/Textarea';
import { COMPLEXITY_LABELS, SESSION_LEVEL_LABELS, SESSION_MODE_LABELS } from '../lib/serviceLabels';
import { WIZARD_TYPES } from '../lib/serviceWizard';
import type { ServiceFormValues } from '../schemas/service-form.schema';
import {
  DELIVERY_DAYS_MAX,
  DELIVERY_DAYS_MIN,
  SERVICE_DESCRIPTION_MAX,
  SERVICE_DESCRIPTION_MIN,
  SERVICE_TITLE_MAX,
  SERVICE_TITLE_MIN,
} from '../schemas/service-request.schema';
import type { Complexity, SessionLevel, SessionMode } from '../schemas/service.schema';

const LEVEL_HINTS: Record<SessionLevel, string> = {
  BEGINNER: 'تعرف الأساسيات وتعلّمها للمبتدئين',
  INTERMEDIATE: 'خبرة عملية في هذه المهارة',
  EXPERT: 'خبرة طويلة وأعمال منشورة',
};
const COMPLEXITY_HINTS: Record<Complexity, string> = {
  SIMPLE: 'مهمة قصيرة ومحددة',
  MEDIUM: 'عمل متوسط الحجم',
  COMPLEX: 'عمل كبير أو متعدد الأجزاء',
};

export type ServiceDetailsStepProps = {
  onChangeType: () => void;
  /** Editing: the type can't change. */
  locked: boolean;
};

/**
 * Step 2 «التفاصيل»: category («أخرى» + its name), title, description, and the fields the
 * contract requires for the type (plan §2.1 #4): a session's length, the provider's level and
 * the mode; a product's delivery days and size.
 */
export function ServiceDetailsStep({ onChangeType, locked }: ServiceDetailsStepProps) {
  const { control, register, formState } = useFormContext<ServiceFormValues>();
  const { errors } = formState;
  const categories = useCategories();
  const [type, categoryId, title, description] = useWatch({
    control,
    name: ['type', 'categoryId', 'title', 'description'],
  });
  const isOther = Boolean(categories.data?.find((c) => c.id === categoryId)?.isOther);
  const copy = WIZARD_TYPES[type ?? 'SESSION'];

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-2 text-sm">
        النوع:
        <b>{copy.label}</b>
        {!locked && (
          <button
            type="button"
            onClick={onChangeType}
            className="font-semibold text-primary hover:underline"
          >
            تغيير
          </button>
        )}
      </div>

      <Controller
        control={control}
        name="categoryId"
        render={({ field, fieldState }) => (
          <Select
            label="التصنيف"
            placeholder={categories.isPending ? 'جارٍ التحميل…' : 'اختر تصنيفاً'}
            options={categories.data?.map((c) => ({ value: c.id, label: c.nameAr })) ?? []}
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
          <Label htmlFor="service-custom-category">اسم التصنيف</Label>
          <Input
            id="service-custom-category"
            placeholder="مثل: الخط العربي"
            {...register('customCategoryName')}
            error={errors.customCategoryName?.message}
          />
        </div>
      )}

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="service-title">عنوان الخدمة</Label>
        <Input
          id="service-title"
          placeholder={copy.titlePlaceholder}
          aria-describedby="service-title-counter"
          className="bidi-plaintext"
          {...register('title')}
        />
        <CharCounter
          id="service-title-counter"
          length={title?.trim().length ?? 0}
          min={SERVICE_TITLE_MIN}
          max={SERVICE_TITLE_MAX}
          hint={copy.titleHint}
          error={errors.title?.message}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="service-description">الوصف</Label>
        <Textarea
          id="service-description"
          rows={4}
          placeholder={copy.descriptionPlaceholder}
          invalid={Boolean(errors.description)}
          aria-describedby="service-description-counter"
          className="bidi-plaintext"
          {...register('description')}
        />
        <CharCounter
          id="service-description-counter"
          length={description?.trim().length ?? 0}
          min={SERVICE_DESCRIPTION_MIN}
          max={SERVICE_DESCRIPTION_MAX}
          error={errors.description?.message}
        />
      </div>

      {type === 'SESSION' ? (
        <>
          <Controller
            control={control}
            name="durationMinutes"
            render={({ field, fieldState }) => (
              <RadioCardGroup
                name="service-duration"
                legend="مدة الجلسة"
                value={field.value === undefined ? undefined : String(field.value)}
                onValueChange={(value) => field.onChange(Number(value))}
                options={[
                  { value: '60', label: 'ساعة واحدة' },
                  { value: '120', label: 'ساعتان' },
                ]}
                error={fieldState.error?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="level"
            render={({ field, fieldState }) => (
              <RadioCardGroup
                name="service-level"
                legend="مستواك في هذه المهارة"
                value={field.value}
                onValueChange={field.onChange}
                options={(Object.keys(SESSION_LEVEL_LABELS) as SessionLevel[]).map((value) => ({
                  value,
                  label: SESSION_LEVEL_LABELS[value],
                  description: LEVEL_HINTS[value],
                }))}
                error={fieldState.error?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="mode"
            render={({ field, fieldState }) => (
              <RadioCardGroup
                name="service-mode"
                legend="طريقة الجلسة"
                value={field.value}
                onValueChange={field.onChange}
                options={(Object.keys(SESSION_MODE_LABELS) as SessionMode[]).map((value) => ({
                  value,
                  label: SESSION_MODE_LABELS[value],
                }))}
                error={fieldState.error?.message}
              />
            )}
          />
        </>
      ) : (
        <>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="service-delivery-days">أيام التسليم</Label>
            <Input
              id="service-delivery-days"
              type="number"
              inputMode="numeric"
              dir="ltr"
              min={DELIVERY_DAYS_MIN}
              max={DELIVERY_DAYS_MAX}
              placeholder={`${DELIVERY_DAYS_MIN}–${DELIVERY_DAYS_MAX}`}
              className="max-w-40"
              {...register('deliveryDays', {
                setValueAs: (value: string) => (value === '' ? undefined : Number(value)),
              })}
              error={errors.deliveryDays?.message}
            />
          </div>
          <Controller
            control={control}
            name="complexity"
            render={({ field, fieldState }) => (
              <RadioCardGroup
                name="service-complexity"
                legend="حجم العمل"
                value={field.value}
                onValueChange={field.onChange}
                options={(Object.keys(COMPLEXITY_LABELS) as Complexity[]).map((value) => ({
                  value,
                  label: COMPLEXITY_LABELS[value],
                  description: COMPLEXITY_HINTS[value],
                }))}
                error={fieldState.error?.message}
              />
            )}
          />
        </>
      )}
    </div>
  );
}
