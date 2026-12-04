import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { DiscardChangesDialog } from '@/shared/components/DiscardChangesDialog';
import { Button } from '@/shared/components/ui/Button';
import { Input } from '@/shared/components/ui/Input';
import { Label } from '@/shared/components/ui/Label';
import { useDiscardGuard } from '@/shared/hooks/useDiscardGuard';
import { cn } from '@/shared/lib/cn';
import { useRunBookingAction } from '../hooks/useRunBookingAction';
import type { ActionTarget } from '../lib/bookingActions';
import {
  DIALOG_BACK_BUTTON,
  DIALOG_FIELD,
  DIALOG_GLOW,
  DIALOG_LABEL,
  DIALOG_MAIN_BUTTON,
} from '../lib/dialogStyles';
import { ScheduleFormSchema, type ScheduleForm } from '../schemas/booking-action-forms.schema';
import { BookingDialogFact } from './BookingDialogFact';
import { BookingDialogShell } from './BookingDialogShell';
import { BookingDialogSummary } from './BookingDialogSummary';
import { ScheduleDayStrip } from './ScheduleDayStrip';

export type BookingScheduleDialogProps = {
  booking: ActionTarget;
  onClose: () => void;
};

/** Provider records the session time agreed with the client (`POST /bookings/{id}/schedule`). */
export function BookingScheduleDialog({ booking, onClose }: BookingScheduleDialogProps) {
  const { run, isPending } = useRunBookingAction();
  const form = useForm<ScheduleForm>({
    resolver: zodResolver(ScheduleFormSchema),
    defaultValues: { scheduledAt: '' },
  });
  const error = form.formState.errors.scheduledAt?.message;
  const scheduledAt = useWatch({ control: form.control, name: 'scheduledAt' });
  const who = booking.otherParty.fullName;

  const submit = form.handleSubmit(async ({ scheduledAt }) => {
    const ok = await run(
      booking.id,
      { action: 'schedule', body: { scheduledAt: new Date(scheduledAt).toISOString() } },
      ['حُفظ الموعد', 'يظهر الموعد لك وللعميل في تفاصيل الحجز.'],
      (e) => form.setError('scheduledAt', { message: e.fieldErrors.scheduledAt ?? e.message }),
    );
    if (ok) onClose();
  });

  const guard = useDiscardGuard({ isDirty: form.formState.isDirty, isBusy: isPending, onClose });

  return (
    <>
      <BookingDialogShell
        onOpenChange={(open) => !open && guard.requestClose()}
        layout="form"
        icon="schedule"
        title="حدّد موعد الجلسة"
        description="اتفقتما على الموعد؟ سجّله هنا ليظهر لكما في تفاصيل الحجز."
        dismissible={!isPending}
        footer={
          <>
            <Button
              type="submit"
              form="booking-schedule"
              isLoading={isPending}
              className={cn(DIALOG_MAIN_BUTTON, DIALOG_GLOW)}
            >
              احفظ الموعد
            </Button>
            <Button
              variant="outline"
              onClick={guard.requestClose}
              disabled={isPending}
              className={DIALOG_BACK_BUTTON}
            >
              إلغاء
            </Button>
          </>
        }
      >
        <BookingDialogSummary booking={booking} variant="compact" />
        <form
          id="booking-schedule"
          onSubmit={(e) => void submit(e)}
          className="flex flex-col gap-2"
        >
          <Label htmlFor="booking-schedule-at" className={cn(DIALOG_LABEL, 'flex justify-between')}>
            التاريخ والوقت
            <span className="text-xs font-medium text-muted-foreground">بتوقيتك المحلي</span>
          </Label>
          <ScheduleDayStrip
            value={scheduledAt}
            controls="booking-schedule-at"
            onPick={(value) =>
              form.setValue('scheduledAt', value, { shouldDirty: true, shouldValidate: true })
            }
          />
          <Input
            id="booking-schedule-at"
            type="datetime-local"
            dir="ltr"
            aria-invalid={Boolean(error)}
            aria-describedby="booking-schedule-error"
            className={cn(DIALOG_FIELD, 'h-12 py-0 font-semibold', error && 'border-danger')}
            {...form.register('scheduledAt')}
          />
          <span
            id="booking-schedule-error"
            aria-live="polite"
            className="min-h-4 text-xs text-danger"
          >
            {error}
          </span>
        </form>
        <BookingDialogFact icon="time" tone="accent" text={`يظهر الموعد لدى ${who} فور حفظه.`} />
      </BookingDialogShell>
      <DiscardChangesDialog
        open={guard.confirmOpen}
        onOpenChange={guard.setConfirmOpen}
        onDiscard={guard.discard}
      />
    </>
  );
}
