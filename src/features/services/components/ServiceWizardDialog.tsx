import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { FormProvider, useForm, useWatch } from 'react-hook-form';
import { useCategories } from '@/features/categories';
import { toApiError } from '@/shared/api/client';
import { DiscardChangesDialog } from '@/shared/components/DiscardChangesDialog';
import { Button } from '@/shared/components/ui/Button';
import { Dialog } from '@/shared/components/ui/Dialog';
import { useDebounce } from '@/shared/hooks/useDebounce';
import { useDiscardGuard } from '@/shared/hooks/useDiscardGuard';
import { useToast } from '@/shared/hooks/useToast';
import { useCreateService, usePriceQuote, useUpdateService } from '../api/services.queries';
import {
  ServiceFormSchema,
  STEP_FIELDS,
  toCreateRequest,
  toFormValues,
  toUpdateRequest,
  type ServiceFormValues,
} from '../schemas/service-form.schema';
import {
  CUSTOM_CATEGORY_MAX,
  CUSTOM_CATEGORY_MIN,
  type PriceQuoteParams,
} from '../schemas/service-request.schema';
import type { Service } from '../schemas/service.schema';
import { ServiceDetailsStep } from './ServiceDetailsStep';
import { ServicePriceStep } from './ServicePriceStep';
import { ServiceTypeStep } from './ServiceTypeStep';
import { WizardStepper } from './WizardStepper';

type Step = 1 | 2 | 3;

const ERRORS: Record<string, string> = {
  LIMIT_REACHED: 'وصلت إلى الحد الأقصى للخدمات النشطة. أوقف خدمة أو أرشفها لتضيف غيرها.',
  EMAIL_NOT_VERIFIED: 'فعّل بريدك أولاً لتنشر خدمة.',
  PHONE_REQUIRED: 'أضف رقم هاتفك أولاً لتنشر خدمة.',
};

export type ServiceWizardDialogProps = {
  /** The service to edit; omit to add one. */
  service?: Service;
  onClose: () => void;
};

/**
 * «أضف خدمة» / «تعديل الخدمة» (design `ProfileMe`, plan 1.10 + §2.1): 3 steps, type → details
 * → price. Creates with `POST /services` or edits with `PATCH /services/{id}` (only the changed
 * fields; the type is fixed). Render it only while open.
 */
export function ServiceWizardDialog({ service, onClose }: ServiceWizardDialogProps) {
  const toast = useToast();
  const isEdit = Boolean(service);
  const [step, setStep] = useState<Step>(isEdit ? 2 : 1);
  const [reachable, setReachable] = useState<Step>(isEdit ? 3 : 1);
  const [formError, setFormError] = useState<string>();
  const create = useCreateService();
  const update = useUpdateService();
  const categories = useCategories();
  const form = useForm<ServiceFormValues>({
    resolver: zodResolver(ServiceFormSchema),
    defaultValues: toFormValues(service),
  });
  const { control, trigger, setError, setValue, getValues, handleSubmit } = form;
  const [type, categoryId, durationMinutes, level, complexity, price] = useWatch({
    control,
    name: ['type', 'categoryId', 'durationMinutes', 'level', 'complexity', 'pricePoints'],
  });
  const category = categories.data?.find((c) => c.id === categoryId);

  // The quote follows the pricing fields, once they settle (plan §2.1 #5).
  const params: PriceQuoteParams | undefined =
    categoryId && type === 'SESSION' && durationMinutes && level
      ? { categoryId, type, durationMinutes, level }
      : categoryId && type === 'DELIVERABLE' && complexity
        ? { categoryId, type, complexity }
        : undefined;
  // Debounce a string key: a new params object every render would never settle.
  const debouncedKey = useDebounce(params ? JSON.stringify(params) : '', 400);
  const quote = usePriceQuote(
    debouncedKey ? (JSON.parse(debouncedKey) as PriceQuoteParams) : undefined,
  );

  // Start from the suggested price the first time a quote arrives.
  useEffect(() => {
    if (quote.data && getValues('pricePoints') === undefined) {
      setValue('pricePoints', quote.data.suggested);
    }
  }, [quote.data, getValues, setValue]);

  const goTo = (next: Step) => {
    setStep(next);
    setReachable((r) => (next > r ? next : r));
  };

  const next = async () => {
    if (step === 1) {
      if (await trigger(STEP_FIELDS[1])) goTo(2);
      return;
    }
    const ok = await trigger(STEP_FIELDS[2], { shouldFocus: true });
    const name = getValues('customCategoryName');
    if (
      category?.isOther &&
      (name.length < CUSTOM_CATEGORY_MIN || name.length > CUSTOM_CATEGORY_MAX)
    ) {
      setError(
        'customCategoryName',
        { message: `اسم التصنيف من ${CUSTOM_CATEGORY_MIN} إلى ${CUSTOM_CATEGORY_MAX} حرفاً` },
        { shouldFocus: true },
      );
      return;
    }
    if (ok) goTo(3);
  };

  const onSubmit = (values: ServiceFormValues) => {
    setFormError(undefined);
    const range = quote.data;
    if (!range) return;
    if (values.pricePoints < range.minAllowed || values.pricePoints > range.maxAllowed) {
      setError('pricePoints', {
        message:
          values.pricePoints < range.minAllowed
            ? `أقل سعر مسموح ${range.minAllowed} نقطة`
            : `أعلى سعر مسموح ${range.maxAllowed} نقطة`,
      });
      return;
    }

    const isOther = Boolean(category?.isOther);
    const onError = (cause: unknown) => {
      const error = toApiError(cause);
      if (error.code === 'PRICE_OUT_OF_RANGE') {
        setError('pricePoints', { message: 'السعر خارج النطاق المسموح. حدّثنا النطاق.' });
        void quote.refetch();
        return;
      }
      const fields = Object.keys(error.fieldErrors) as (keyof ServiceFormValues)[];
      if (fields.length > 0) {
        fields.forEach((field) => setError(field, { message: error.fieldErrors[field] }));
        goTo(STEP_FIELDS[3].includes(fields[0]) ? 3 : 2);
        return;
      }
      setFormError(ERRORS[error.code] ?? error.message);
    };

    if (service) {
      const body = toUpdateRequest(values, service, isOther);
      if (Object.keys(body).length === 0) return onClose();
      update.mutate(
        { id: service.id, body },
        {
          onSuccess: (saved) => {
            toast.success('حُفظت الخدمة', { description: `«${saved.title}» محدّثة في ملفك.` });
            onClose();
          },
          onError,
        },
      );
      return;
    }
    create.mutate(toCreateRequest(values, isOther), {
      onSuccess: (created) => {
        toast.success('نُشرت الخدمة', {
          description: `«${created.title}» تظهر الآن في ملفك ونتائج البحث.`,
        });
        if (created.giftPoints > 0) {
          toast.success(`حصلت على ${created.giftPoints} نقطة هدية`, {
            description: 'مكافأة أول خدمة تنشرها. أُضيفت إلى رصيدك.',
          });
        }
        onClose();
      },
      onError,
    });
  };

  const pending = create.isPending || update.isPending;
  const guard = useDiscardGuard({ isDirty: form.formState.isDirty, isBusy: pending, onClose });

  return (
    <>
      <Dialog
        open
        onOpenChange={(open) => !open && guard.requestClose()}
        title={isEdit ? 'تعديل الخدمة' : 'أضف خدمة'}
        description={`الخطوة ${step} من 3`}
        size="lg"
        dismissible={!pending}
        footer={
          <>
            {step > 1 && (
              <Button
                variant="outline"
                onClick={() => setStep((s) => (s - 1) as Step)}
                disabled={pending}
                className="me-auto"
              >
                رجوع
              </Button>
            )}
            <Button variant="ghost" onClick={guard.requestClose} disabled={pending}>
              إلغاء
            </Button>
            {/* Distinct keys: React must not reuse the «التالي» button as the submit one. Reusing it
                turns it into `type="submit"` during the click that opens step 3, and the browser
                then submits the form, publishing the service before a price is chosen. */}
            {step < 3 ? (
              <Button key="next" onClick={() => void next()}>
                التالي
              </Button>
            ) : (
              <Button
                key="submit"
                type="submit"
                form="service-wizard-form"
                isLoading={pending}
                disabled={!quote.data || price === undefined}
              >
                {pending ? 'جارٍ الحفظ…' : isEdit ? 'حفظ التعديلات' : 'انشر الخدمة'}
              </Button>
            )}
          </>
        }
      >
        <FormProvider {...form}>
          <form
            id="service-wizard-form"
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              if (step === 3) void handleSubmit(onSubmit)(event);
            }}
            className="flex flex-col gap-6"
          >
            <WizardStepper
              step={step}
              reachable={reachable}
              onStepChange={(n) => setStep(n as Step)}
            />
            {formError && (
              <p role="alert" className="rounded-lg bg-danger-muted px-3 py-2 text-sm text-danger">
                {formError}
              </p>
            )}
            {step === 1 && <ServiceTypeStep locked={isEdit} onPicked={() => goTo(2)} />}
            {step === 2 && <ServiceDetailsStep locked={isEdit} onChangeType={() => setStep(1)} />}
            {step === 3 && (
              <ServicePriceStep
                quote={quote.data}
                isLoading={quote.isFetching}
                error={quote.error}
                onRetry={() => void quote.refetch()}
                categoryName={category?.nameAr ?? ''}
              />
            )}
          </form>
        </FormProvider>
      </Dialog>
      <DiscardChangesDialog
        open={guard.confirmOpen}
        onOpenChange={guard.setConfirmOpen}
        onDiscard={guard.discard}
      />
    </>
  );
}
