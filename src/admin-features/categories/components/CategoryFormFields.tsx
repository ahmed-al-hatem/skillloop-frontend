import { useId } from 'react';
import { useFormContext } from 'react-hook-form';
import { Input } from '@/shared/components/ui/Input';
import { Label } from '@/shared/components/ui/Label';
import { cn } from '@/shared/lib/cn';
import type { CategoryFormInput, CategoryFormValues } from '../schemas/category-form.schema';

type PointsField = 'baseRate' | 'basePoints' | 'minPoints' | 'maxPoints';

const PRICING: { name: PointsField; label: string }[] = [
  { name: 'baseRate', label: 'ساعة الجلسة' },
  { name: 'basePoints', label: 'مهمة بسيطة' },
  { name: 'minPoints', label: 'الحد الأدنى' },
  { name: 'maxPoints', label: 'الحد الأعلى' },
];

function Required() {
  return <span className="text-danger"> *</span>;
}

export type CategoryFormFieldsProps = {
  /** Fields are read-only while the request runs. */
  disabled: boolean;
  isNew: boolean;
};

/** Names, icon and points pricing (`CategoryCreate`). Lives inside the drawer's `FormProvider`. */
export function CategoryFormFields({ disabled, isNew }: CategoryFormFieldsProps) {
  const id = useId();
  const {
    register,
    trigger,
    getFieldState,
    formState: { errors },
  } = useFormContext<CategoryFormInput, unknown, CategoryFormValues>();
  const pricingError = PRICING.some((p) => errors[p.name]);

  return (
    <>
      {isNew && (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${id}-slug`}>معرّف الرابط *</Label>
          <Input
            id={`${id}-slug`}
            dir="ltr"
            disabled={disabled}
            error={errors.slug?.message}
            {...register('slug')}
          />
          <p className="text-xs text-muted-foreground">
            حروف إنجليزية صغيرة وأرقام وشرطات؛ لا يمكن تغييره لاحقاً.
          </p>
        </div>
      )}
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${id}-ar`} className="text-[13px] font-semibold">
          الاسم بالعربية
          <Required />
        </Label>
        <Input
          id={`${id}-ar`}
          dir="rtl"
          aria-required="true"
          disabled={disabled}
          className="h-11 rounded-[10px]"
          error={errors.nameAr?.message}
          {...register('nameAr')}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${id}-en`} className="text-[13px] font-semibold">
          الاسم بالإنجليزية
          <Required />
        </Label>
        <Input
          id={`${id}-en`}
          dir="ltr"
          aria-required="true"
          disabled={disabled}
          className="h-11 rounded-[10px] font-latin"
          error={errors.nameEn?.message}
          {...register('nameEn')}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${id}-icon`} className="text-[13px] font-semibold">
          الأيقونة <span className="font-normal text-muted-foreground">(اختياري)</span>
        </Label>
        <Input
          id={`${id}-icon`}
          dir="ltr"
          placeholder="general"
          aria-describedby={`${id}-icon-hint`}
          disabled={disabled}
          className="h-11 rounded-[10px] font-latin"
          error={errors.icon?.message}
          {...register('icon')}
        />
        <p id={`${id}-icon-hint`} className="text-xs text-muted-foreground">
          اسم الأيقونة من مفاتيح التصنيفات المعتمدة، أو اتركه فارغاً للقيمة الافتراضية general.
        </p>
      </div>
      <fieldset
        disabled={disabled}
        className={cn(
          'grid grid-cols-2 gap-2.5 rounded-xl border p-3.5 transition-colors',
          pricingError ? 'border-danger/60' : 'border-border',
        )}
      >
        <legend className="px-1.5 text-[13px] font-semibold">تسعير النقاط</legend>
        {PRICING.map(({ name, label }) => (
          <div key={name} className="flex min-w-0 flex-col gap-1.5">
            <Label htmlFor={`${id}-${name}`} className="text-xs text-muted-foreground">
              {label}
              <Required />
            </Label>
            <Input
              id={`${id}-${name}`}
              type="number"
              min={1}
              step={1}
              dir="ltr"
              inputMode="numeric"
              aria-required="true"
              className="h-[42px] rounded-[10px] font-latin font-semibold"
              error={errors[name]?.message}
              // `min ≤ max` is checked on `maxPoints`: re-check it when the minimum changes.
              {...register(name, {
                valueAsNumber: true,
                onChange: () => {
                  if (name === 'minPoints' && getFieldState('maxPoints').isTouched) {
                    void trigger('maxPoints');
                  }
                },
              })}
            />
          </div>
        ))}
        <p className="col-span-full text-xs text-muted-foreground">
          ساعة الجلسة للمستوى المبتدئ، والحد الأدنى ≤ الحد الأعلى.
        </p>
      </fieldset>
      <p className="text-xs text-muted-foreground">الأسعار الجديدة تُطبق على الخدمات الجديدة فقط.</p>
    </>
  );
}
