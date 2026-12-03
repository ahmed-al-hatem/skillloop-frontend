import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { DiscardChangesDialog } from '@/shared/components/DiscardChangesDialog';
import { Button } from '@/shared/components/ui/Button';
import { Dialog } from '@/shared/components/ui/Dialog';
import { Input } from '@/shared/components/ui/Input';
import { Label } from '@/shared/components/ui/Label';
import { useDiscardGuard } from '@/shared/hooks/useDiscardGuard';
import { useRunBookingAction } from '../hooks/useRunBookingAction';
import type { ActionTarget } from '../lib/bookingActions';
import { ScheduleFormSchema, type ScheduleForm } from '../schemas/booking-action-forms.schema';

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
      <Dialog
        open
        onOpenChange={(open) => !open && guard.requestClose()}
        title="حدّد موعد الجلسة"
        description="اتفقت مع العميل على الموعد؟ سجّله هنا ليظهر لكما في تفاصيل الحجز."
        footer={
          <>
            <Button variant="outline" onClick={guard.requestClose} disabled={isPending}>
              إلغاء
            </Button>
            <Button type="submit" form="booking-schedule" isLoading={isPending}>
              احفظ الموعد
            </Button>
          </>
        }
      >
        <form
          id="booking-schedule"
          onSubmit={(e) => void submit(e)}
          className="flex flex-col gap-1.5"
        >
          <Label htmlFor="booking-schedule-at">التاريخ والوقت</Label>
          <Input
            id="booking-schedule-at"
            type="datetime-local"
            dir="ltr"
            aria-invalid={Boolean(error)}
            aria-describedby="booking-schedule-error"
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
      </Dialog>
      <DiscardChangesDialog
        open={guard.confirmOpen}
        onOpenChange={guard.setConfirmOpen}
        onDiscard={guard.discard}
      />
    </>
  );
}
