import { zodResolver } from '@hookform/resolvers/zod';
import { useRef } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { toApiError } from '@/shared/api/client';
import { DiscardChangesDialog } from '@/shared/components/DiscardChangesDialog';
import { Button } from '@/shared/components/ui/Button';
import { CharCounter } from '@/shared/components/ui/CharCounter';
import { Label } from '@/shared/components/ui/Label';
import { Textarea } from '@/shared/components/ui/Textarea';
import { useDiscardGuard } from '@/shared/hooks/useDiscardGuard';
import { useToast } from '@/shared/hooks/useToast';
import { cn } from '@/shared/lib/cn';
import { useOpenDispute } from '../api/bookings.queries';
import { DISPUTE_RETRY_MESSAGE, finalDisputeError } from '../lib/disputeErrors';
import type { ActionTarget } from '../lib/bookingActions';
import {
  DIALOG_BACK_BUTTON,
  DIALOG_FIELD,
  DIALOG_GLOW,
  DIALOG_LABEL,
  DIALOG_MAIN_BUTTON,
} from '../lib/dialogStyles';
import { DisputeFormSchema, type DisputeForm } from '../schemas/review-dispute.schema';
import { BookingDialogFact } from './BookingDialogFact';
import { BookingDialogShell } from './BookingDialogShell';
import { DisputeReasonChips } from './DisputeReasonChips';
import { DisputeImagesInput } from './DisputeImagesInput';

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
  const { errors, isDirty } = form.formState;

  // Blocks a second request from a fast double click, before `isPending` reaches the button.
  const sending = useRef(false);
  async function onValid(values: DisputeForm) {
    if (sending.current) return;
    sending.current = true;
    try {
      await mutation.mutateAsync({ id: booking.id, body: values });
      toast.success('فُتح النزاع', { description: 'يراجعه فريق المنصة، ويصلك بريد عند القرار.' });
      onClose();
    } catch (e) {
      const error = toApiError(e);
      const fields = ['reason', 'description', 'images'] as const;
      const field = fields.find((f) => error.fieldErrors[f]);
      const final = finalDisputeError(error);
      if (field) form.setError(field, { message: error.fieldErrors[field] });
      else if (final) {
        toast.error(final);
        onClose();
      } else {
        // Worth a retry: keep the dialog and what was written.
        toast.error('تعذّر فتح النزاع', { description: DISPUTE_RETRY_MESSAGE });
      }
    } finally {
      sending.current = false;
    }
  }

  const guard = useDiscardGuard({ isDirty: isDirty, isBusy: mutation.isPending, onClose });

  return (
    <>
      <BookingDialogShell
        onOpenChange={(open) => !open && guard.requestClose()}
        layout="form"
        icon="dispute"
        title="افتح نزاعاً"
        description="يراجع فريق المنصة الحجز والرسائل بحياد، ويقرّر لمن تذهب النقاط."
        dismissible={!mutation.isPending}
        size="lg"
        footer={
          <>
            <Button
              type="submit"
              form="booking-dispute"
              isLoading={mutation.isPending}
              className={cn(DIALOG_MAIN_BUTTON, DIALOG_GLOW)}
            >
              افتح النزاع
            </Button>
            <Button
              variant="outline"
              onClick={guard.requestClose}
              disabled={mutation.isPending}
              className={DIALOG_BACK_BUTTON}
            >
              إلغاء
            </Button>
          </>
        }
      >
        <form
          id="booking-dispute"
          onSubmit={(e) => void form.handleSubmit(onValid)(e)}
          className="flex flex-col gap-4"
        >
          <div className="flex flex-col gap-2">
            <span id="booking-dispute-reason-label" className={DIALOG_LABEL}>
              سبب النزاع
            </span>
            <Controller
              control={form.control}
              name="reason"
              render={({ field }) => (
                <DisputeReasonChips
                  name={field.name}
                  labelId="booking-dispute-reason-label"
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  invalid={Boolean(errors.reason)}
                  errorId="booking-dispute-reason-error"
                />
              )}
            />
            <span
              id="booking-dispute-reason-error"
              aria-live="polite"
              className="text-xs text-danger empty:hidden"
            >
              {errors.reason && 'اختر السبب'}
            </span>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="booking-dispute-text" className={DIALOG_LABEL}>
              ماذا حدث؟
            </Label>
            <Textarea
              id="booking-dispute-text"
              rows={4}
              maxLength={2000}
              invalid={Boolean(errors.description)}
              aria-describedby="booking-dispute-count"
              className={cn(DIALOG_FIELD, 'bidi-plaintext')}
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
          <div className="flex flex-col gap-2">
            <Label id="booking-dispute-images-label" className={DIALOG_LABEL}>
              لقطات شاشة{' '}
              <span className="text-xs font-medium text-muted-foreground">(اختياري)</span>
            </Label>
            <Controller
              control={form.control}
              name="images"
              render={({ field }) => (
                <DisputeImagesInput
                  labelId="booking-dispute-images-label"
                  files={field.value ?? []}
                  onChange={field.onChange}
                  errorId="booking-dispute-images-error"
                />
              )}
            />
            <span
              id="booking-dispute-images-error"
              aria-live="polite"
              className="text-xs text-danger empty:hidden"
            >
              {errors.images?.message}
            </span>
          </div>
        </form>
        <BookingDialogFact
          icon="lock"
          tone="accent"
          text={`تبقى ${booking.pricePoints} نقطة محجوزة حتى صدور القرار، ويصلك بريد عند الحكم.`}
          emphasis={`${booking.pricePoints} نقطة`}
        />
      </BookingDialogShell>
      <DiscardChangesDialog
        open={guard.confirmOpen}
        onOpenChange={guard.setConfirmOpen}
        onDiscard={guard.discard}
      />
    </>
  );
}
