import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { DiscardChangesDialog } from '@/shared/components/DiscardChangesDialog';
import { Button } from '@/shared/components/ui/Button';
import { CharCounter } from '@/shared/components/ui/CharCounter';
import { Dialog } from '@/shared/components/ui/Dialog';
import { Label } from '@/shared/components/ui/Label';
import { Textarea } from '@/shared/components/ui/Textarea';
import { useDiscardGuard } from '@/shared/hooks/useDiscardGuard';
import { useRunBookingAction } from '../hooks/useRunBookingAction';
import type { ActionTarget } from '../lib/bookingActions';
import {
  RequestChangesFormSchema,
  type RequestChangesForm,
} from '../schemas/booking-action-forms.schema';

export type BookingChangesDialogProps = {
  booking: ActionTarget;
  onClose: () => void;
};

/** Receiver asks for changes after delivery (`POST /bookings/{id}/request-changes`, max 2). */
export function BookingChangesDialog({ booking, onClose }: BookingChangesDialogProps) {
  const { run, isPending } = useRunBookingAction();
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
      <Dialog
        open
        onOpenChange={(open) => !open && guard.requestClose()}
        title="اطلب تعديلاً"
        description="اشرح بوضوح ما تريد تعديله. يصل طلبك إلى مقدّم الخدمة ويتوقف الإتمام التلقائي."
        footer={
          <>
            <Button variant="outline" onClick={guard.requestClose} disabled={isPending}>
              إلغاء
            </Button>
            <Button type="submit" form="booking-changes" isLoading={isPending}>
              أرسل الطلب
            </Button>
          </>
        }
      >
        <form
          id="booking-changes"
          onSubmit={(e) => void submit(e)}
          className="flex flex-col gap-1.5"
        >
          <Label htmlFor="booking-changes-note">ما المطلوب تعديله؟</Label>
          <Textarea
            id="booking-changes-note"
            rows={4}
            maxLength={1000}
            invalid={Boolean(error)}
            aria-describedby="booking-changes-count"
            className="bidi-plaintext"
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
      </Dialog>
      <DiscardChangesDialog
        open={guard.confirmOpen}
        onOpenChange={guard.setConfirmOpen}
        onDiscard={guard.discard}
      />
    </>
  );
}
