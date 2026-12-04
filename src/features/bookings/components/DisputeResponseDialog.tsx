import { zodResolver } from '@hookform/resolvers/zod';
import { useRef, useState } from 'react';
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
import { DISPUTE_RETRY_MESSAGE, finalDisputeError } from '../lib/disputeErrors';
import {
  DisputeResponseFormSchema,
  type Dispute,
  type DisputeResponseForm,
} from '../schemas/review-dispute.schema';
import { BookingIcon } from './BookingIcon';
import { DisputeImagesInput } from './DisputeImagesInput';
import { DisputeReasonTag } from './DisputeReasonTag';

export type DisputeResponseDialogProps = {
  dispute: Dispute;
  /** The receiver who opened the dispute, for the copy. */
  receiverName: string;
  onClose: () => void;
};

/**
 * Provider's one reply to a dispute (`POST /disputes/{id}/response`, multipart). The reply can't be
 * edited, so sending asks for a confirmation first.
 */
export function DisputeResponseDialog({
  dispute,
  receiverName,
  onClose,
}: DisputeResponseDialogProps) {
  const mutation = useRespondToDispute();
  const toast = useToast();
  const [confirming, setConfirming] = useState(false);
  // A fast double click shares the request in flight instead of sending a second one.
  const inFlight = useRef<Promise<void> | null>(null);
  const form = useForm<DisputeResponseForm>({
    resolver: zodResolver(DisputeResponseFormSchema),
    defaultValues: { response: '', images: [] },
  });
  const response = useWatch({ control: form.control, name: 'response' });
  const { errors, isDirty } = form.formState;
  const guard = useDiscardGuard({ isDirty, isBusy: mutation.isPending, onClose });

  function send() {
    inFlight.current ??= submitReply().finally(() => {
      inFlight.current = null;
    });
    return inFlight.current;
  }

  async function submitReply() {
    try {
      await mutation.mutateAsync({ id: dispute.id, body: form.getValues() });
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
      const final = finalDisputeError(error);
      if (final) {
        // Already answered, resolved or not mine: the page refreshes behind the dialog.
        toast.error(final);
        onClose();
        return;
      }
      // Worth a retry: keep the dialog and what was written.
      toast.error('تعذّر إرسال الرد', { description: DISPUTE_RETRY_MESSAGE });
    }
  }

  return (
    <>
      <Dialog
        open={!confirming}
        onOpenChange={(open) => !open && guard.requestClose()}
        title="الرد على النزاع"
        description={`اشرح ما حدث من جهتك وأرفق ما يدعم كلامك. يرى ${receiverName} وفريق المنصة ردك.`}
        icon={<BookingIcon name="reply" />}
        iconTone="primary"
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={guard.requestClose}>
              إلغاء
            </Button>
            <Button type="submit" form="dispute-response">
              <BookingIcon name="reply" className="size-4" />
              إرسال الرد
            </Button>
          </>
        }
      >
        <form
          id="dispute-response"
          onSubmit={(e) => void form.handleSubmit(() => setConfirming(true))(e)}
          className="flex flex-col gap-4"
        >
          <details open className="group rounded-xl bg-results-band">
            <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-2.5 text-sm font-semibold [&::-webkit-details-marker]:hidden">
              <BookingIcon name="message" className="size-4 text-muted-foreground" />
              <span className="min-w-0 flex-1 truncate">شكوى {receiverName.split(' ')[0]}</span>
              <DisputeReasonTag reason={dispute.reason} />
              <BookingIcon
                name="chevronDown"
                className="size-4 text-muted-foreground transition-transform group-open:rotate-180"
              />
            </summary>
            <p className="line-clamp-4 border-t border-border/70 px-3 py-2.5 text-sm/7 text-foreground/80 bidi-plaintext">
              {dispute.description}
            </p>
          </details>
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
              hint="اكتب الوقائع بالتواريخ قدر الإمكان."
              error={errors.response?.message}
            />
          </div>
          <div className="flex flex-col gap-2 rounded-xl bg-results-band p-3">
            <Label id="dispute-response-images-label">
              الأدلة <span className="font-normal text-muted-foreground">(اختياري)</span>
            </Label>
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
              className="text-xs text-danger empty:hidden"
            >
              {errors.images?.message}
            </span>
          </div>
          <p className="flex items-start gap-2 rounded-lg bg-warning-muted px-3 py-2.5 text-sm/6 text-warning">
            <BookingIcon name="lock" className="mt-0.5 size-4" />
            <span>
              يُرسل الرد <b>مرة واحدة فقط</b>، ولا يمكن تعديله أو إضافة صور بعده.
            </span>
          </p>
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
