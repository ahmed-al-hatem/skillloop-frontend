import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { toApiError } from '@/shared/api/client';
import { ConfirmDialog } from '@/shared/components/ConfirmDialog';
import { DiscardChangesDialog } from '@/shared/components/DiscardChangesDialog';
import { Button } from '@/shared/components/ui/Button';
import { CharCounter } from '@/shared/components/ui/CharCounter';
import { Dialog } from '@/shared/components/ui/Dialog';
import { Label } from '@/shared/components/ui/Label';
import { Textarea } from '@/shared/components/ui/Textarea';
import { useDiscardGuard } from '@/shared/hooks/useDiscardGuard';
import { useToast } from '@/shared/hooks/useToast';
import { useRespondToDispute } from '../api/bookings.queries';
import {
  DisputeResponseFormSchema,
  type DisputeResponseForm,
} from '../schemas/review-dispute.schema';
import { DisputeImagesInput } from './DisputeImagesInput';

export type DisputeResponseDialogProps = {
  disputeId: string;
  /** The receiver who opened the dispute, for the copy. */
  receiverName: string;
  onClose: () => void;
};

/**
 * Provider's one reply to a dispute (`POST /disputes/{id}/response`, multipart). The reply can't be
 * edited, so sending asks for a confirmation first.
 */
export function DisputeResponseDialog({
  disputeId,
  receiverName,
  onClose,
}: DisputeResponseDialogProps) {
  const mutation = useRespondToDispute();
  const toast = useToast();
  const [confirming, setConfirming] = useState(false);
  const form = useForm<DisputeResponseForm>({
    resolver: zodResolver(DisputeResponseFormSchema),
    defaultValues: { response: '', images: [] },
  });
  const response = useWatch({ control: form.control, name: 'response' });
  const { errors, isDirty } = form.formState;
  const guard = useDiscardGuard({ isDirty, isBusy: mutation.isPending, onClose });

  async function send() {
    try {
      await mutation.mutateAsync({ id: disputeId, body: form.getValues() });
      toast.success('أُرسل ردك', { description: 'يراجع فريق المنصة الطرفين ثم يصدر القرار.' });
      onClose();
    } catch (e) {
      const error = toApiError(e);
      setConfirming(false);
      const field = (['response', 'images'] as const).find((f) => error.fieldErrors[f]);
      if (field) {
        form.setError(field, { message: error.fieldErrors[field] });
        return;
      }
      // Already answered or resolved: the page refreshes behind the dialog.
      toast.error(error.message);
      onClose();
    }
  }

  return (
    <>
      <Dialog
        open={!confirming}
        onOpenChange={(open) => !open && guard.requestClose()}
        title="الرد على النزاع"
        description={`اشرح ما حدث من جهتك وأرفق ما يدعم كلامك. يرى ${receiverName} وفريق المنصة ردك.`}
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={guard.requestClose}>
              إلغاء
            </Button>
            <Button type="submit" form="dispute-response">
              مراجعة وإرسال
            </Button>
          </>
        }
      >
        <form
          id="dispute-response"
          onSubmit={(e) => void form.handleSubmit(() => setConfirming(true))(e)}
          className="flex flex-col gap-4"
        >
          <p className="rounded-lg bg-warning-muted px-3 py-2.5 text-sm/7 text-warning">
            يمكنك الرد <b>مرة واحدة فقط</b>، ولا يمكن تعديله بعد الإرسال.
          </p>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="dispute-response-text">ردك</Label>
            <Textarea
              id="dispute-response-text"
              rows={6}
              maxLength={2000}
              invalid={Boolean(errors.response)}
              aria-describedby="dispute-response-count"
              className="bidi-plaintext"
              {...form.register('response')}
            />
            <CharCounter
              id="dispute-response-count"
              length={response.length}
              min={1}
              max={2000}
              error={errors.response?.message}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label id="dispute-response-images-label">لقطات شاشة (اختياري، حتى 5)</Label>
            <Controller
              control={form.control}
              name="images"
              render={({ field }) => (
                <DisputeImagesInput
                  labelId="dispute-response-images-label"
                  files={field.value}
                  onChange={field.onChange}
                  errorId="dispute-response-images-error"
                />
              )}
            />
            <span
              id="dispute-response-images-error"
              aria-live="polite"
              className="min-h-4 text-xs text-danger"
            >
              {errors.images?.message}
            </span>
          </div>
        </form>
      </Dialog>
      <ConfirmDialog
        open={confirming}
        onOpenChange={(open) => !open && setConfirming(false)}
        risk="medium"
        title="إرسال ردك؟"
        effect="يُرسل الرد إلى فريق المنصة والعميل، ولا يمكن تعديله أو إرسال رد آخر."
        confirmLabel="أرسل الرد"
        cancelLabel="رجوع للتعديل"
        isPending={mutation.isPending}
        onConfirm={send}
      />
      <DiscardChangesDialog
        open={guard.confirmOpen}
        onOpenChange={guard.setConfirmOpen}
        onDiscard={guard.discard}
      />
    </>
  );
}
