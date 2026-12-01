import { useEffect, type ReactNode } from 'react';
import { ErrorState } from '@/shared/components/ErrorState';
import { useBookingFlow, type BookingFlowService } from '../hooks/useBookingFlow';
import { BookingAlert } from './BookingAlert';
import { BookingFlowSkeleton } from './BookingFlowSkeleton';
import { BookingForm } from './BookingForm';
import { BookingHeader } from './BookingHeader';
import { BookingInactive } from './BookingInactive';
import { BookingInsufficient } from './BookingInsufficient';
import { BookingSuccess } from './BookingSuccess';

export type BookingFlowProps = {
  service: BookingFlowService;
  /** Id for the dialog's `aria-labelledby`: every screen puts it on its heading. */
  titleId: string;
  /** Large faded category icon for the header band. Decoration only. */
  decoration?: ReactNode;
  /** Back to the service details. */
  onBack: () => void;
  /** Closes the whole dialog. */
  onClose: () => void;
  /** `true` while `POST /bookings` is on its way: the dialog must ignore Esc and backdrop clicks. */
  onBusyChange?: (busy: boolean) => void;
};

/**
 * The booking step inside the service details dialog: picks the screen (ready, sending, success,
 * inactive account, not enough points) and wires the actions. Logic lives in `useBookingFlow`.
 */
export function BookingFlow({
  service,
  titleId,
  decoration,
  onBack,
  onClose,
  onBusyChange,
}: BookingFlowProps) {
  const { view, submit, isSubmitting, banner } = useBookingFlow(service);

  useEffect(() => {
    onBusyChange?.(isSubmitting);
    return () => onBusyChange?.(false);
  }, [isSubmitting, onBusyChange]);

  // Screen readers and keyboard users land on the new screen's heading when it changes.
  useEffect(() => {
    if (view.kind === 'loading') return;
    document.getElementById(titleId)?.focus({ preventScroll: true });
  }, [view.kind, titleId]);

  if (view.kind === 'success') {
    return (
      <BookingSuccess
        booking={view.booking}
        titleId={titleId}
        decoration={decoration}
        onClose={onClose}
      />
    );
  }

  const full = view.kind === 'ready' || view.kind === 'loading';
  const header = (
    <BookingHeader
      service={service}
      titleId={titleId}
      decoration={decoration}
      variant={full ? 'full' : 'compact'}
      showPrice={view.kind === 'inactive'}
      locked={isSubmitting}
      onBack={onBack}
      onClose={onClose}
    />
  );

  switch (view.kind) {
    case 'loading':
      return (
        <>
          {header}
          <BookingFlowSkeleton />
        </>
      );
    case 'loadError':
      return (
        <>
          {header}
          <ErrorState
            className="flex-1 py-14"
            title="تعذّر تجهيز الحجز"
            error={view.error}
            onRetry={view.retry}
            isRetrying={view.isRetrying}
          />
        </>
      );
    case 'own':
      return (
        <>
          {header}
          <div className="p-4 sm:p-6">
            <BookingAlert
              banner={{
                tone: 'info',
                icon: 'user',
                title: 'هذه خدمتك',
                message: 'لا يمكنك حجز خدمة تقدّمها أنت.',
                action: null,
                blocksSubmit: true,
              }}
            />
          </div>
        </>
      );
    case 'inactive':
      return (
        <>
          {header}
          <BookingInactive missing={view.missing} onLater={onBack} />
        </>
      );
    case 'insufficient':
      return (
        <>
          {header}
          <BookingInsufficient
            pricePoints={service.pricePoints}
            pointsAvailable={view.pointsAvailable}
            pointsHeld={view.pointsHeld}
            pointsNeeded={view.pointsNeeded}
            onBack={onBack}
          />
        </>
      );
    case 'ready':
      return (
        <>
          {header}
          <BookingForm
            service={service}
            pointsAvailable={view.pointsAvailable}
            isSubmitting={isSubmitting}
            banner={banner}
            onSubmit={submit}
            onClose={onClose}
          />
        </>
      );
  }
}
