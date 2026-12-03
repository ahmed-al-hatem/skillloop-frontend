import { useEffect, useId, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toApiError } from '@/shared/api/client';
import { Button } from '@/shared/components/ui/Button';
import { CharCounter } from '@/shared/components/ui/CharCounter';
import { Input } from '@/shared/components/ui/Input';
import { Label } from '@/shared/components/ui/Label';
import { useOnlineStatus } from '@/shared/hooks/useOnlineStatus';
import { useToast } from '@/shared/hooks/useToast';
import { formatPoints } from '@/shared/lib/format';
import type { useAdjustPoints } from '../api/members.queries';
import { actionErrorMessage } from '../lib/actionErrorMessage';
import { REASON_MAX, REASON_MIN } from '../schemas/member-forms.schema';
import type { AdminUserDetails } from '../schemas/member.schema';
import {
  LARGE_ADJUSTMENT,
  PointsFormSchema,
  type PointsFormInput,
  type PointsFormValues,
} from '../schemas/points-form.schema';
import { DialogErrorBanner } from './DialogErrorBanner';
import { PointsPreview } from './PointsPreview';

export type PointsAdjustmentFormProps = {
  member: AdminUserDetails;
  adjust: ReturnType<typeof useAdjustPoints>;
  onDone: () => void;
  /** The «إلغاء» button; the dialog decides whether to ask before closing. */
  onCancel: () => void;
  /** Reports unsaved input to the dialog, so Esc and the close button can ask first. */
  onDirtyChange: (dirty: boolean) => void;
};

/**
 * Amount, before → after preview, reason and (above 500) an acknowledgement. Server field errors
 * go next to their field; 422 and others to a banner. Mounted on each open, so it starts empty.
 */
export function PointsAdjustmentForm({
  member,
  adjust,
  onDone,
  onCancel,
  onDirtyChange,
}: PointsAdjustmentFormProps) {
  const id = useId();
  const toast = useToast();
  const isOnline = useOnlineStatus();
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    control,
    register,
    handleSubmit,
    setError,
    setValue,
    formState: { errors, isValid, dirtyFields },
  } = useForm<PointsFormInput, unknown, PointsFormValues>({
    resolver: zodResolver(PointsFormSchema),
    mode: 'onTouched',
    defaultValues: { reason: '', acknowledged: false },
  });
  const [amount, reason] = useWatch({ control, name: ['amount', 'reason'] });
  const large = Number.isFinite(amount) && Math.abs(amount ?? 0) > LARGE_ADJUSTMENT;
  const pending = adjust.isPending;
  // Per-field flags, not `isDirty`: an empty number input reads as NaN, which counts as a change.
  const isDirty = Boolean(dirtyFields.amount || dirtyFields.reason);
  useEffect(() => onDirtyChange(isDirty), [isDirty, onDirtyChange]);
  useEffect(() => () => onDirtyChange(false), [onDirtyChange]);

  const submit = handleSubmit(async ({ amount, reason }) => {
    setServerError(null);
    try {
      const tx = await adjust.mutateAsync({ amount, reason });
      toast.success('تم تعديل النقاط', {
        description: `الرصيد المتاح الآن ${formatPoints(tx.availableAfter)} نقطة. سُجّل التعديل مع السبب.`,
      });
      onDone();
    } catch (err) {
      const error = toApiError(err);
      // 400 details go next to their field; 422 (e.g. INSUFFICIENT_POINTS) and others to the banner.
      const { amount: amountError, reason: reasonError } = error.fieldErrors;
      if (amountError) setError('amount', { message: amountError });
      if (reasonError) setError('reason', { message: reasonError });
      if (!amountError && !reasonError) {
        setServerError(actionErrorMessage(error, 'تعذّر تعديل النقاط.'));
      }
    }
  });

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-4">
      <DialogErrorBanner message={serverError} />
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${id}-amount`} className="text-[13px] font-semibold">
          القيمة (موجبة للإضافة، سالبة للخصم) <span className="text-danger">*</span>
        </Label>
        <Input
          id={`${id}-amount`}
          type="number"
          step={1}
          dir="ltr"
          inputMode="numeric"
          aria-required="true"
          disabled={pending}
          className="h-11 font-latin"
          error={errors.amount?.message}
          {...register('amount', {
            valueAsNumber: true,
            // A new amount needs a fresh acknowledgement (design).
            onChange: () => setValue('acknowledged', false, { shouldValidate: true }),
          })}
        />
      </div>
      <PointsPreview before={member.pointsAvailable} amount={amount} />
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${id}-reason`} className="text-[13px] font-semibold">
          السبب <span className="text-danger">*</span>
        </Label>
        <Input
          id={`${id}-reason`}
          maxLength={REASON_MAX}
          aria-required="true"
          aria-invalid={errors.reason ? true : undefined}
          aria-describedby={`${id}-reason-count`}
          placeholder="مثال: تعويض عن خطأ تقني في الحجز #B-8790"
          disabled={pending}
          className="h-11"
          {...register('reason')}
        />
        <CharCounter
          id={`${id}-reason-count`}
          length={(reason ?? '').trim().length}
          min={REASON_MIN}
          max={REASON_MAX}
          hint={`من ${REASON_MIN} إلى ${REASON_MAX} حرف`}
          error={errors.reason?.message}
        />
      </div>
      {large && (
        <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-warning/40 bg-warning-muted p-3 text-[13px] leading-[1.7] has-checked:border-primary">
          <input
            type="checkbox"
            disabled={pending}
            className="mt-[3px] size-[18px] shrink-0 accent-primary"
            {...register('acknowledged')}
          />
          <span>
            <b>مبلغ كبير (أكثر من {LARGE_ADJUSTMENT}).</b> أؤكد أنني راجعت القيمة وأنها مقصودة.
          </span>
        </label>
      )}
      {!isOnline && (
        <p id={`${id}-blocked`} className="text-xs text-warning">
          لا يمكن تعديل النقاط دون اتصال بالإنترنت.
        </p>
      )}
      <div className="flex flex-wrap justify-end gap-2.5">
        <Button variant="outline" onClick={onCancel} disabled={pending} className="h-11">
          إلغاء
        </Button>
        <Button
          type="submit"
          isLoading={pending}
          disabled={!isValid || !isOnline}
          aria-describedby={isOnline ? undefined : `${id}-blocked`}
          className="h-11 font-bold"
        >
          {pending ? 'جارٍ التطبيق…' : 'تطبيق التعديل'}
        </Button>
      </div>
    </form>
  );
}
