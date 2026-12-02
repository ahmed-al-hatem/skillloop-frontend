import { useFormContext, useWatch } from 'react-hook-form';
import { ErrorState } from '@/shared/components/ErrorState';
import { PointsAmount } from '@/shared/components/ui/PointsAmount';
import { Skeleton } from '@/shared/components/ui/Skeleton';
import { Slider } from '@/shared/components/ui/Slider';
import { cn } from '@/shared/lib/cn';
import { WIZARD_TYPES } from '../lib/serviceWizard';
import type { ServiceFormValues } from '../schemas/service-form.schema';
import type { PriceQuote } from '../schemas/service-request.schema';

const STEP = 5;

export type ServicePriceStepProps = {
  quote: PriceQuote | undefined;
  isLoading: boolean;
  error: unknown;
  onRetry: () => void;
  categoryName: string;
};

/**
 * Step 3 «السعر» (plan §2.1 #5): the suggested price and the allowed range come from
 * `GET /pricing/quote` (never computed here). The member can use the suggestion or pick any
 * whole number inside the range, with − / + 5 or the slider.
 */
export function ServicePriceStep({
  quote,
  isLoading,
  error,
  onRetry,
  categoryName,
}: ServicePriceStepProps) {
  const { control, setValue, register, formState } = useFormContext<ServiceFormValues>();
  const [type, price] = useWatch({ control, name: ['type', 'pricePoints'] });
  const unit = WIZARD_TYPES[type ?? 'SESSION'].unit;

  if (isLoading && !quote) {
    return <Skeleton aria-busy="true" className="h-48 rounded-xl" />;
  }
  if (!quote) {
    return <ErrorState error={error} onRetry={onRetry} message="تعذّر حساب السعر المقترح." />;
  }

  const { suggested, minAllowed, maxAllowed } = quote;
  const set = (value: number) =>
    setValue('pricePoints', Math.min(maxAllowed, Math.max(minAllowed, value)), {
      shouldDirty: true,
      shouldValidate: true,
    });
  const valid = Number.isInteger(price) && price >= minAllowed && price <= maxAllowed;
  const isSuggested = price === suggested;
  const stepButton =
    'flex size-11 shrink-0 items-center justify-center rounded-xl border border-input text-lg font-bold hover:bg-accent disabled:pointer-events-none disabled:opacity-40';

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-3 rounded-xl bg-accent p-4">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="text-sm text-muted-foreground">السعر المقترح</span>
          <span className="flex items-baseline gap-2">
            <PointsAmount value={suggested} size="md" className="text-xl font-bold" />
            <span className="text-sm text-muted-foreground">{unit}</span>
          </span>
          <span className="text-xs text-muted-foreground">
            حسب تصنيف «{categoryName}» ونوع الخدمة. يساعدك على الظهور بسعر عادل.
          </span>
        </div>
        {isSuggested ? (
          <span className="text-sm font-semibold text-success">مُطبّق</span>
        ) : (
          <button
            type="button"
            onClick={() => set(suggested)}
            className="rounded-lg px-3 py-2 text-sm font-semibold text-primary hover:bg-background/60"
          >
            استخدم المقترح
          </button>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="service-price" className="text-sm font-semibold">
          سعرك بالنقاط
        </label>
        <div dir="ltr" className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => set((valid ? price : suggested) - STEP)}
            disabled={valid && price <= minAllowed}
            aria-label={`أنقص ${STEP} نقاط`}
            className={stepButton}
          >
            −
          </button>
          <input
            id="service-price"
            type="number"
            inputMode="numeric"
            min={minAllowed}
            max={maxAllowed}
            aria-invalid={formState.errors.pricePoints ? true : undefined}
            aria-describedby="service-price-range service-price-error"
            className={cn(
              'h-11 w-28 rounded-xl border border-input bg-background px-3 text-center font-latin text-lg font-bold focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
              formState.errors.pricePoints && 'border-danger',
            )}
            {...register('pricePoints', {
              setValueAs: (value: string) => (value === '' ? undefined : Number(value)),
            })}
          />
          <button
            type="button"
            onClick={() => set((valid ? price : suggested) + STEP)}
            disabled={valid && price >= maxAllowed}
            aria-label={`زِد ${STEP} نقاط`}
            className={stepButton}
          >
            +
          </button>
          <span dir="rtl" className="text-sm text-muted-foreground">
            {unit}
          </span>
        </div>
        <Slider
          label="السعر بالنقاط"
          value={valid ? price : suggested}
          onValueChange={set}
          min={minAllowed}
          max={maxAllowed}
          step={STEP}
          formatValue={(value) => `${value}`}
        />
        <p id="service-price-range" className="text-sm text-muted-foreground">
          النطاق المسموح:{' '}
          <bdi dir="ltr" className="font-latin font-semibold text-foreground">
            {minAllowed}–{maxAllowed}
          </bdi>{' '}
          نقطة
        </p>
        <p id="service-price-error" aria-live="polite" className="text-sm text-danger">
          {formState.errors.pricePoints?.message}
        </p>
      </div>
    </div>
  );
}
