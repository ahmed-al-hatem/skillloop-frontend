import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { toApiError } from '@/shared/api/client';
import { DiscardChangesDialog } from '@/shared/components/DiscardChangesDialog';
import { Button } from '@/shared/components/ui/Button';
import { CharCounter } from '@/shared/components/ui/CharCounter';
import { Dialog } from '@/shared/components/ui/Dialog';
import { Label } from '@/shared/components/ui/Label';
import { Textarea } from '@/shared/components/ui/Textarea';
import { useDiscardGuard } from '@/shared/hooks/useDiscardGuard';
import { useToast } from '@/shared/hooks/useToast';
import { useCreateReview } from '../api/bookings.queries';
import type { ActionTarget } from '../lib/bookingActions';
import { ReviewFormSchema, type ReviewForm } from '../schemas/review-dispute.schema';
import { StarRatingInput } from './StarRatingInput';

export type BookingReviewDialogProps = {
  booking: ActionTarget;
  onClose: () => void;
};

/** Review the other side once, within 14 days of completion (`POST /bookings/{id}/review`). */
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
      <Dialog
        open
        onOpenChange={(open) => !open && guard.requestClose()}
        title={`قيّم ${who}`}
        description="يظهر تقييمك في ملفه العام. يمكنك التقييم مرة واحدة خلال 14 يوماً من إتمام الحجز."
        footer={
          <>
            <Button variant="outline" onClick={guard.requestClose} disabled={mutation.isPending}>
              إلغاء
            </Button>
            <Button type="submit" form="booking-review" isLoading={mutation.isPending}>
              انشر التقييم
            </Button>
          </>
        }
      >
        <form id="booking-review" onSubmit={(e) => void submit(e)} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <span id="booking-review-stars" className="text-sm font-semibold">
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
            <span aria-live="polite" className="min-h-4 text-xs text-danger">
              {errors.rating?.message}
            </span>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="booking-review-comment">تعليقك (اختياري)</Label>
            <Textarea
              id="booking-review-comment"
              rows={4}
              maxLength={500}
              invalid={Boolean(errors.comment)}
              aria-describedby="booking-review-count"
              className="bidi-plaintext"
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
      </Dialog>
      <DiscardChangesDialog
        open={guard.confirmOpen}
        onOpenChange={guard.setConfirmOpen}
        onDiscard={guard.discard}
      />
    </>
  );
}
