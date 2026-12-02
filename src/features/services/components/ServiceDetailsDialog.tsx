import { useEffect, useId, useState } from 'react';
import { LoginRequiredDialog, useRequireAuth } from '@/features/auth';
import { BookingFlow } from '@/features/bookings';
import { CategoryGlyph } from '@/features/categories';
import { ApiRequestError } from '@/shared/api/client';
import { ErrorState } from '@/shared/components/ErrorState';
import { useModalDialog } from '@/shared/hooks/useModalDialog';
import { cn } from '@/shared/lib/cn';
import { useService } from '../api/services.queries';
import { toBookingService } from '../lib/toBookingService';
import { ServiceBookingBar } from './ServiceBookingBar';
import { ServiceDetailsContent } from './ServiceDetailsContent';
import { ServiceDetailsSkeleton } from './ServiceDetailsSkeleton';

export type ServiceDetailsDialogProps = {
  /** Open while set (`?service=<id>`). */
  serviceId: string | undefined;
  /** Shows the booking step instead of the details (`?book=1`). */
  booking: boolean;
  onBook: () => void;
  /** Back from the booking step to the details. */
  onCloseBooking: () => void;
  onClose: () => void;
};

/**
 * Service details over the skills list (the user keeps their place and filters).
 * Native <dialog> via `useModalDialog`: focus trap, Esc, backdrop click, scroll lock.
 * Phones: full screen. Larger screens: centered panel. The booking bar stays visible.
 * «احجز الخدمة» swaps the content for the booking step (no dialog on top of a dialog).
 */
export function ServiceDetailsDialog({
  serviceId,
  booking,
  onBook,
  onCloseBooking,
  onClose,
}: ServiceDetailsDialogProps) {
  const open = Boolean(serviceId);
  // While `POST /bookings` is on its way, Esc and backdrop clicks are ignored.
  const [bookingBusy, setBookingBusy] = useState(false);
  const dialogProps = useModalDialog({
    open,
    onOpenChange: (next) => !next && onClose(),
    dismissible: !bookingBusy,
  });
  const titleId = useId();
  const { isSignedIn } = useRequireAuth();
  const { data: service, isPending, isError, error, refetch, isRefetching } = useService(serviceId);

  // Guest on a `?book=1` link, or the session expired mid-booking (the token is gone): ask to log
  // in. Its links return to this URL, so the booking step reopens with the saved note.
  const needsLogin = open && booking && !isSignedIn;
  // Opened one frame later: mounting both dialogs together would put the login dialog under
  // this one (the child's `showModal()` runs first).
  const [loginReady, setLoginReady] = useState(false);
  useEffect(() => {
    if (!needsLogin) return;
    const frame = requestAnimationFrame(() => setLoginReady(true));
    return () => {
      cancelAnimationFrame(frame);
      setLoginReady(false);
    };
  }, [needsLogin]);

  if (!open) return null;

  const notFound = error instanceof ApiRequestError && error.status === 404;
  // A `?book=1` link only shows the booking step to a member, for a service that can be booked.
  const showBooking = booking && isSignedIn && service?.status === 'ACTIVE';

  return (
    <dialog
      {...dialogProps}
      aria-modal="true"
      aria-labelledby={titleId}
      className={cn(
        // `overflow-clip`: the panel scrolls itself. A scrolling <dialog> would flash a scrollbar while
        // the panel slides in (a transform counts as overflow), shaking the panel sideways.
        'fixed inset-0 m-0 flex size-full max-h-none max-w-none items-center justify-center overflow-clip bg-transparent p-0 text-foreground sm:p-6',
        'backdrop:bg-background/75 light:backdrop:bg-foreground/45',
      )}
    >
      <div
        className={cn(
          'relative flex h-dvh w-full flex-col overflow-hidden bg-surface text-start shadow-2xl',
          'sm:h-auto sm:max-h-[min(880px,calc(100dvh-3rem))] sm:max-w-[640px] sm:rounded-[24px]',
          'transition-[opacity,translate,scale] duration-modal ease-spring motion-reduce:transition-none',
          'starting:translate-y-3 starting:scale-97 starting:opacity-0',
        )}
      >
        {showBooking ? (
          <BookingFlow
            key={service.id}
            service={toBookingService(service)}
            titleId={titleId}
            decoration={<CategoryGlyph icon={service.category.icon} />}
            onBack={onCloseBooking}
            onClose={onClose}
            onBusyChange={setBookingBusy}
          />
        ) : (
          <>
            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق"
              className={cn(
                'absolute end-4 top-4 z-10 flex size-10 items-center justify-center rounded-xl bg-surface/80 text-foreground backdrop-blur-sm',
                'transition-colors duration-micro hover:bg-surface focus-visible:ring-3 focus-visible:ring-primary/40 focus-visible:outline-none',
              )}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                aria-hidden="true"
                className="size-5"
              >
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
              {isPending ? (
                <>
                  <h2 id={titleId} className="sr-only">
                    تفاصيل الخدمة
                  </h2>
                  <ServiceDetailsSkeleton />
                </>
              ) : isError ? (
                <>
                  <h2 id={titleId} className="sr-only">
                    تفاصيل الخدمة
                  </h2>
                  <ErrorState
                    className="py-16"
                    title={notFound ? 'هذه الخدمة غير موجودة' : 'تعذّر تحميل الخدمة'}
                    message={notFound ? 'ربما حُذف الرابط أو تغيّر. تصفّح الخدمات الأخرى.' : undefined}
                    error={error}
                    onRetry={notFound ? undefined : () => void refetch()}
                    isRetrying={isRefetching}
                  />
                </>
              ) : (
                <ServiceDetailsContent service={service} titleId={titleId} />
              )}
            </div>

            {service && <ServiceBookingBar service={service} onBook={onBook} />}
          </>
        )}
        <LoginRequiredDialog
          open={loginReady && needsLogin}
          onOpenChange={(next) => !next && onCloseBooking()}
          title="سجّل دخولك لتكمل الحجز"
          description="انتهت جلستك أو لم تسجّل دخولك بعد. ملاحظتك محفوظة وستعود إلى الحجز مباشرة."
        />
      </div>
    </dialog>
  );
}
