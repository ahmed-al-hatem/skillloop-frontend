import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { DiscardChangesDialog } from '@/shared/components/DiscardChangesDialog';
import { Button } from '@/shared/components/ui/Button';
import { CharCounter } from '@/shared/components/ui/CharCounter';
import { Label } from '@/shared/components/ui/Label';
import { Textarea } from '@/shared/components/ui/Textarea';
import { useDiscardGuard } from '@/shared/hooks/useDiscardGuard';
import { cn } from '@/shared/lib/cn';
import { useRunBookingAction } from '../hooks/useRunBookingAction';
import type { ActionTarget } from '../lib/bookingActions';
import {
  RequestChangesFormSchema,
  type RequestChangesForm,
} from '../schemas/booking-action-forms.schema';
import {
  DIALOG_BACK_BUTTON,
  DIALOG_FIELD,
  DIALOG_GLOW,
  DIALOG_LABEL,
  DIALOG_MAIN_BUTTON,
} from '../lib/dialogStyles';
import { BookingDialogFact } from './BookingDialogFact';
import { BookingDialogShell } from './BookingDialogShell';
import { BookingDialogSummary } from './BookingDialogSummary';

export type BookingChangesDialogProps = {
  booking: ActionTarget;
  onClose: () => void;
};

/** Receiver asks for changes after delivery (`POST /bookings/{id}/request-changes`, max 2). */
export function BookingChangesDialog({ booking, onClose }: BookingChangesDialogProps) {
  const { run, isPending } = useRunBookingAction();
  const who = booking.otherParty.fullName;
  const form = useForm<RequestChangesForm>({
    resolver: zodResolver(RequestChangesFormSchema),
    defaultValues: { note: '' },
  });
  const note = useWatch({ control: form.control, name: 'note' });
  const error = form.formState.errors.note?.message;

  const submit = form.handleSubmit(async (values) => {
    const ok = await run(
      booking.id,
      { action: 'request-changes', body: values },
      ['أُرسل طلب التعديل', 'توقّف الإتمام التلقائي حتى يسلّم مقدّم الخدمة النسخة المعدّلة.'],
      (e) => form.setError('note', { message: e.fieldErrors.note ?? e.message }),
    );
    if (ok) onClose();
  });

  const guard = useDiscardGuard({ isDirty: form.formState.isDirty, isBusy: isPending, onClose });

  return (
    <>
      <BookingDialogShell
        onOpenChange={(open) => !open && guard.requestClose()}
        layout="form"
        icon="changes"
        title="اطلب تعديلاً"
        description={`اشرح ما تريد تغييره، ويصل طلبك إلى ${who} مباشرة.`}
        dismissible={!isPending}
        footer={
          <>
            <Button
              type="submit"
              form="booking-changes"
              isLoading={isPending}
              className={cn(DIALOG_MAIN_BUTTON, DIALOG_GLOW)}
            >
              أرسل طلب التعديل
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
          id="booking-changes"
          onSubmit={(e) => void submit(e)}
          className="flex flex-col gap-1.5"
        >
          <Label htmlFor="booking-changes-note" className={DIALOG_LABEL}>
            ما المطلوب تعديله؟
          </Label>
          <Textarea
            id="booking-changes-note"
            rows={4}
            maxLength={1000}
            invalid={Boolean(error)}
            aria-describedby="booking-changes-count"
            className={cn(DIALOG_FIELD, 'bidi-plaintext')}
            {...form.register('note')}
          />
          <CharCounter
            id="booking-changes-count"
            length={note.length}
            max={1000}
            min={10}
            error={error}
          />
        </form>
        <BookingDialogFact
          icon="pause"
          tone="accent"
          text={`يتوقف الإتمام التلقائي حتى يسلّمك ${who} النسخة المعدّلة.`}
          emphasis="الإتمام التلقائي"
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
