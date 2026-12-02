import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { toApiError } from '@/shared/api/client';
import { Button } from '@/shared/components/ui/Button';
import { CharCounter } from '@/shared/components/ui/CharCounter';
import { Dialog } from '@/shared/components/ui/Dialog';
import { Input } from '@/shared/components/ui/Input';
import { Label } from '@/shared/components/ui/Label';
import { Select } from '@/shared/components/ui/Select';
import { Textarea } from '@/shared/components/ui/Textarea';
import { useToast } from '@/shared/hooks/useToast';
import { useOpenDispute } from '../api/bookings.queries';
import type { ActionTarget } from '../lib/bookingActions';
import {
  DisputeFormSchema,
  type DisputeForm,
  type DisputeReason,
} from '../schemas/review-dispute.schema';

const REASONS: { value: DisputeReason; label: string }[] = [
  { value: 'PROVIDER_NO_SHOW', label: 'لم يحضر مقدّم الخدمة' },
  { value: 'NOT_DELIVERED', label: 'لم يُسلَّم العمل' },
  { value: 'POOR_QUALITY', label: 'الجودة أقل من المتوقع' },
  { value: 'NOT_AS_DESCRIBED', label: 'لا يطابق وصف الخدمة' },
  { value: 'OTHER', label: 'سبب آخر' },
];

export type BookingDisputeDialogProps = {
  booking: ActionTarget;
  onClose: () => void;
};

/**
 * Receiver opens a dispute (`POST /bookings/{id}/dispute`, multipart). The contract requires a
 * reason, so the design's single text field gets a reason picker before it.
 */
export function BookingDisputeDialog({ booking, onClose }: BookingDisputeDialogProps) {
  const mutation = useOpenDispute();
  const toast = useToast();
  const form = useForm<DisputeForm>({
    resolver: zodResolver(DisputeFormSchema),
    defaultValues: { reason: undefined, description: '', images: [] },
  });
  const description = useWatch({ control: form.control, name: 'description' });
  const { errors } = form.formState;

  const submit = form.handleSubmit(async (values) => {
    try {
      await mutation.mutateAsync({ id: booking.id, body: values });
      toast.success('فُتح النزاع', { description: 'يراجعه فريق المنصة، ويصلك بريد عند القرار.' });
      onClose();
    } catch (e) {
      const error = toApiError(e);
      const fields = ['reason', 'description', 'images'] as const;
      const field = fields.find((f) => error.fieldErrors[f]);
      if (field) form.setError(field, { message: error.fieldErrors[field] });
      else {
        toast.error(error.message);
        onClose();
      }
    }
  });

  return (
    <Dialog
      open
      onOpenChange={(open) => !open && !mutation.isPending && onClose()}
      title="افتح نزاعاً"
      description="يراجع فريق المنصة الحجز والرسائل. تبقى النقاط محجوزة حتى صدور القرار."
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={mutation.isPending}>
            إلغاء
          </Button>
          <Button
            type="submit"
            form="booking-dispute"
            variant="destructive"
            isLoading={mutation.isPending}
          >
            افتح النزاع
          </Button>
        </>
      }
    >
      <form id="booking-dispute" onSubmit={(e) => void submit(e)} className="flex flex-col gap-4">
        <Controller
          control={form.control}
          name="reason"
          render={({ field }) => (
            <Select
              label="سبب النزاع"
              placeholder="اختر السبب"
              options={REASONS}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              error={errors.reason && 'اختر السبب'}
            />
          )}
        />
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="booking-dispute-text">ماذا حدث؟</Label>
          <Textarea
            id="booking-dispute-text"
            rows={4}
            maxLength={2000}
            invalid={Boolean(errors.description)}
            aria-describedby="booking-dispute-count"
            {...form.register('description')}
          />
          <CharCounter
            id="booking-dispute-count"
            length={description.length}
            min={20}
            max={2000}
            error={errors.description?.message}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="booking-dispute-images">لقطات شاشة (اختياري، حتى 5)</Label>
          <Controller
            control={form.control}
            name="images"
            render={({ field }) => (
              <Input
                id="booking-dispute-images"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                aria-describedby="booking-dispute-images-error"
                onChange={(e) => field.onChange(Array.from(e.target.files ?? []))}
              />
            )}
          />
          <span
            id="booking-dispute-images-error"
            aria-live="polite"
            className="min-h-4 text-xs text-danger"
          >
            {errors.images?.message}
          </span>
        </div>
      </form>
    </Dialog>
  );
}
