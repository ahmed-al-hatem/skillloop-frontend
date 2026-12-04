import { zodResolver } from '@hookform/resolvers/zod';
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
import { useCreateReview } from '../api/bookings.queries';
import type { ActionTarget } from '../lib/bookingActions';
import {
  DIALOG_BACK_BUTTON,
  DIALOG_FIELD,
  DIALOG_GLOW,
  DIALOG_LABEL,
  DIALOG_MAIN_BUTTON,
} from '../lib/dialogStyles';
import { ReviewFormSchema, type ReviewForm } from '../schemas/review-dispute.schema';
import { BookingDialogFact } from './BookingDialogFact';
import { BookingDialogShell } from './BookingDialogShell';
import { StarRatingInput } from './StarRatingInput';

export type BookingReviewDialogProps = {
  booking: ActionTarget;
  onClose: () => void;
};

/** Review the other side once, within 2 days of completion (`POST /bookings/{id}/review`). */
export function BookingReviewDialog({ booking, onClose }: BookingReviewDialogProps) {
  const mutation = useCreateReview();
  const toast = useToast();
  const who = booking.otherParty.fullName;
  const form = useForm<ReviewForm>({
    resolver: zodResolver(ReviewFormSchema),
    defaultValues: { rating: 0, comment: '' },
  });
  const comment = useWatch({ control: form.control, name: 'comment' });
  const { errors, isDirty } = form.formState;

  const submit = form.handleSubmit(async (values) => {
    try {
      await mutation.mutateAsync({ id: booking.id, body: values });
      toast.success('نُشر تقييمك', { description: `شكراً لك، يظهر الآن في ملف ${who}.` });
      onClose();
    } catch (e) {
      const error = toApiError(e);
      if (error.fieldErrors.comment)
        form.setError('comment', { message: error.fieldErrors.comment });
      else if (error.fieldErrors.rating)
        form.setError('rating', { message: error.fieldErrors.rating });
      else {
        // ALREADY_REVIEWED, REVIEW_WINDOW_CLOSED, INVALID_STATE_TRANSITION: nothing to retry.
        toast.error(error.message);
        onClose();
      }
    }
  });

  const guard = useDiscardGuard({ isDirty: isDirty, isBusy: mutation.isPending, onClose });

  return (
    <>
      <BookingDialogShell
        onOpenChange={(open) => !open && guard.requestClose()}
        layout="form"
        icon="review"
        title={`كيف كانت تجربتك مع ${who}؟`}
        description="تقييمك يساعد الآخرين على الاختيار، ويظهر في ملفه العام."
        dismissible={!mutation.isPending}
        footer={
          <>
            <Button
              type="submit"
              form="booking-review"
              isLoading={mutation.isPending}
              className={cn(DIALOG_MAIN_BUTTON, DIALOG_GLOW)}
            >
              أرسل التقييم
            </Button>
            <Button
              variant="outline"
              onClick={guard.requestClose}
              disabled={mutation.isPending}
              className={DIALOG_BACK_BUTTON}
            >
              لاحقاً
            </Button>
          </>
        }
      >
        <form id="booking-review" onSubmit={(e) => void submit(e)} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <span id="booking-review-stars" className="sr-only">
              تقييمك
            </span>
            <Controller
              control={form.control}
              name="rating"
              render={({ field }) => (
                <StarRatingInput
                  value={field.value}
                  onChange={field.onChange}
                  labelId="booking-review-stars"
                />
              )}
            />
            <span aria-live="polite" className="text-center text-xs text-danger empty:hidden">
              {errors.rating?.message}
            </span>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="booking-review-comment" className={DIALOG_LABEL}>
              تعليقك <span className="text-xs font-medium text-muted-foreground">(اختياري)</span>
            </Label>
            <Textarea
              id="booking-review-comment"
              rows={4}
              maxLength={500}
              invalid={Boolean(errors.comment)}
              aria-describedby="booking-review-count"
              placeholder="ما الذي أعجبك؟ وما الذي يمكن تحسينه؟"
              className={cn(DIALOG_FIELD, 'bidi-plaintext')}
              {...form.register('comment')}
            />
            <CharCounter
              id="booking-review-count"
              length={comment.length}
              max={500}
              error={errors.comment?.message}
            />
          </div>
        </form>
        <BookingDialogFact
          icon="time"
          tone="accent"
          text="تقييم واحد لكل حجز، خلال يومين من إتمامه."
          emphasis="يومين"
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
