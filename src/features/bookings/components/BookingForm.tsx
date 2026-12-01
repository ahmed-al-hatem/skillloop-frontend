import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useId } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { PointsAmount } from '@/shared/components/ui/PointsAmount';
import { Spinner } from '@/shared/components/ui/Spinner';
import { cn } from '@/shared/lib/cn';
import type { BookingFlowService } from '../hooks/useBookingFlow';
import type { BookingErrorBanner } from '../lib/createBookingError';
import { PROVIDER_ANSWER_HOURS } from '../lib/bookingRules';
import { primaryActionClass } from '../lib/bookingUi';
import { readNoteDraft, saveNoteDraft } from '../lib/noteDraft';
import { BookingNoteFormSchema, type BookingNoteForm } from '../schemas/booking.schema';
import { BookingAlert } from './BookingAlert';
import { BookingAlertAction } from './BookingAlertAction';
import { BookingNoteField } from './BookingNoteField';
import { BookingPointsTicket } from './BookingPointsTicket';

export type BookingFormProps = {
  service: BookingFlowService;
  pointsAvailable: number;
  isSubmitting: boolean;
  banner: BookingErrorBanner | null;
  onSubmit: (note: string, onFieldErrors: (fieldErrors: Record<string, string>) => void) => void;
  onClose: () => void;
};

/** Screens A (ready) and D (sending): the note, the points ticket and the confirm bar. */
export function BookingForm({
  service,
  pointsAvailable,
  isSubmitting,
  banner,
  onSubmit,
  onClose,
}: BookingFormProps) {
  const statusId = useId();
  const form = useForm<BookingNoteForm>({
    resolver: zodResolver(BookingNoteFormSchema),
    mode: 'onTouched',
    defaultValues: { note: readNoteDraft(service.id) },
  });
  const note = useWatch({ control: form.control, name: 'note' });

  useEffect(() => saveNoteDraft(service.id, note), [service.id, note]);

  const submit = form.handleSubmit(({ note: value }) =>
    onSubmit(value, (fieldErrors) => {
      if (fieldErrors.note)
        form.setError('note', { message: fieldErrors.note }, { shouldFocus: true });
    }),
  );
  const blocked = banner?.blocksSubmit ?? false;

  return (
    <form
      noValidate
      onSubmit={(event) => void submit(event)}
      aria-describedby={isSubmitting ? statusId : undefined}
      className="flex min-h-0 flex-1 flex-col"
    >
      <div
        aria-busy={isSubmitting}
        className={cn(
          'flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto overscroll-contain px-4 py-5 sm:px-6 sm:py-6',
          'transition-opacity duration-micro',
          isSubmitting && 'opacity-60',
        )}
      >
        <BookingNoteField
          registration={form.register('note')}
          length={note.length}
          error={form.formState.errors.note?.message}
          readOnly={isSubmitting}
        />
        <BookingPointsTicket
          pricePoints={service.pricePoints}
          pointsAvailable={pointsAvailable}
          answerHours={PROVIDER_ANSWER_HOURS}
        />
      </div>

      <footer className="relative flex shrink-0 flex-col gap-3 border-t border-border-subtle bg-surface px-4 pt-3 pb-5 sm:px-6 sm:py-4">
        {isSubmitting && (
          <span
            aria-hidden="true"
            className="absolute inset-x-0 -top-px h-[3px] overflow-hidden bg-accent"
          >
            <span className="block h-full w-full animate-pulse bg-primary motion-reduce:animate-none" />
          </span>
        )}
        {banner && !isSubmitting && (
          <BookingAlert
            banner={banner}
            action={
              banner.action && (
                <BookingAlertAction
                  action={banner.action}
                  onRetry={() => void submit()}
                  onClose={onClose}
                />
              )
            }
          />
        )}
        <div className="flex items-center justify-between gap-4">
          <div className={cn('flex flex-col gap-0.5', isSubmitting && 'opacity-60')}>
            <span className="text-xs text-muted-foreground">ستُحجز من رصيدك</span>
            <span className="text-lg font-extrabold sm:text-[22px]">
              <PointsAmount
                value={service.pricePoints}
                size="md"
                className="[&>img]:size-5 sm:[&>img]:size-[22px]"
              />
            </span>
          </div>
          <button
            type="submit"
            disabled={isSubmitting || blocked}
            className={cn(primaryActionClass, 'flex-1 sm:max-w-[260px] sm:min-w-[240px]')}
          >
            {isSubmitting ? (
              <>
                <Spinner className="size-5" label="جارٍ الإرسال" />
                جارٍ إرسال طلبك…
              </>
            ) : (
              'تأكيد الحجز'
            )}
          </button>
        </div>
        <p
          id={statusId}
          role="status"
          className={cn('text-center text-xs text-muted-foreground', !isSubmitting && 'sr-only')}
        >
          {isSubmitting
            ? `نرسل طلبك إلى ${service.provider.fullName} الآن. لا تغلق النافذة، الأمر يستغرق ثوانٍ.`
            : ''}
        </p>
      </footer>
    </form>
  );
}
