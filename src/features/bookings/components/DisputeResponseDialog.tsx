import { zodResolver } from '@hookform/resolvers/zod';
import { useRef, useState } from 'react';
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
import { useRespondToDispute } from '../api/bookings.queries';
import {
  DIALOG_BACK_BUTTON,
  DIALOG_FIELD,
  DIALOG_GLOW,
  DIALOG_LABEL,
  DIALOG_MAIN_BUTTON,
} from '../lib/dialogStyles';
import { DISPUTE_RETRY_MESSAGE, finalDisputeError } from '../lib/disputeErrors';
import {
  DisputeResponseFormSchema,
  type Dispute,
  type DisputeResponseForm,
} from '../schemas/review-dispute.schema';
import { BookingConfirmDialog } from './BookingConfirmDialog';
import { BookingDialogShell } from './BookingDialogShell';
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
  const images = useWatch({ control: form.control, name: 'images' });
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
      <BookingDialogShell
        open={!confirming}
        onOpenChange={(open) => !open && guard.requestClose()}
        layout="form"
        icon="reply"
        title="الرد على النزاع"
        description={
          <>
            <span className="me-1.5 inline-flex h-6 items-center rounded-full bg-secondary px-2.5 align-middle text-xs font-bold text-secondary-foreground">
              ردّ واحد فقط
            </span>
            اشرح ما حدث من جهتك. يرى {receiverName} وفريق المنصة ردك.
          </>
        }
        size="lg"
        footer={
          <>
            <Button
              type="submit"
              form="dispute-response"
              className={cn(DIALOG_MAIN_BUTTON, DIALOG_GLOW)}
            >
              راجع وأرسل
            </Button>
            <Button variant="outline" onClick={guard.requestClose} className={DIALOG_BACK_BUTTON}>
              إلغاء
            </Button>
          </>
        }
      >
        <form
          id="dispute-response"
          onSubmit={(e) => void form.handleSubmit(() => setConfirming(true))(e)}
          className="flex flex-col gap-4"
        >
          <details open className="group rounded-2xl border border-primary/10 bg-placeholder">
            <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-2.5 text-sm font-semibold [&::-webkit-details-marker]:hidden">
              <BookingIcon name="message" className="size-4 text-muted-foreground" />
              <span className="min-w-0 flex-1 truncate">شكوى {receiverName.split(' ')[0]}</span>
              <DisputeReasonTag reason={dispute.reason} />
              <BookingIcon
                name="chevronDown"
                className="size-4 text-muted-foreground transition-transform group-open:rotate-180"
              />
            </summary>
            <p className="line-clamp-4 border-t border-primary/10 px-3.5 py-2.5 text-sm/7 text-foreground/80 bidi-plaintext">
              {dispute.description}
            </p>
          </details>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="dispute-response-text" className={DIALOG_LABEL}>
              ردّك
            </Label>
            <Textarea
              id="dispute-response-text"
              rows={6}
              maxLength={2000}
              invalid={Boolean(errors.response)}
              aria-describedby="dispute-response-count"
              className={cn(DIALOG_FIELD, 'bidi-plaintext')}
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
          <div className="flex flex-col gap-2">
            <Label id="dispute-response-images-label" className={DIALOG_LABEL}>
              الأدلة <span className="text-xs font-medium text-muted-foreground">(اختياري)</span>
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
        </form>
      </BookingDialogShell>
      <BookingConfirmDialog
        open={confirming}
        onOpenChange={(open) => !open && setConfirming(false)}
        risk="medium"
        icon="send"
        title="نرسل ردّك الآن؟"
        lead={`يقرؤه فريق المنصة و${receiverName}، ويُضاف إلى ملف النزاع.`}
        summary={
          <div className="flex items-start gap-3 rounded-[18px] border border-primary/10 bg-placeholder px-3.5 py-3">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-accent text-primary">
              <BookingIcon name="message" className="size-6" />
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5 text-start">
              <strong className="text-[14.5px] font-bold">
                ردّك · <bdi className="font-latin">{response.trim().length}</bdi> حرفاً
              </strong>
              <span className="line-clamp-2 text-[12.5px] text-muted-foreground bidi-plaintext">
                {response.trim()}
              </span>
              {images.length > 0 && (
                <span className="text-xs font-semibold text-primary">
                  الصور المرفقة: <bdi className="font-latin">{images.length}</bdi>
                </span>
              )}
            </div>
          </div>
        }
        facts={[
          {
            icon: 'lock',
            tone: 'muted',
            text: 'ردّ واحد فقط: لا يمكن تعديله أو إرسال رد آخر بعده.',
          },
        ]}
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
