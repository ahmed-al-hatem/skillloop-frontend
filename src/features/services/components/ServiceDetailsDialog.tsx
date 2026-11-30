import { useId } from 'react';
import { ApiRequestError } from '@/shared/api/client';
import { ErrorState } from '@/shared/components/ErrorState';
import { useModalDialog } from '@/shared/hooks/useModalDialog';
import { cn } from '@/shared/lib/cn';
import { useService } from '../api/services.queries';
import { ServiceBookingBar } from './ServiceBookingBar';
import { ServiceDetailsContent } from './ServiceDetailsContent';
import { ServiceDetailsSkeleton } from './ServiceDetailsSkeleton';

export type ServiceDetailsDialogProps = {
  /** Open while set (`?service=<id>`). */
  serviceId: string | undefined;
  onClose: () => void;
};

/**
 * Service details over the skills list (the user keeps their place and filters).
 * Native <dialog> via `useModalDialog`: focus trap, Esc, backdrop click, scroll lock.
 * Phones: full screen. Larger screens: centered panel. The booking bar stays visible.
 */
export function ServiceDetailsDialog({ serviceId, onClose }: ServiceDetailsDialogProps) {
  const open = Boolean(serviceId);
  const dialogProps = useModalDialog({
    open,
    onOpenChange: (next) => !next && onClose(),
  });
  const titleId = useId();
  const { data: service, isPending, isError, error, refetch, isRefetching } = useService(serviceId);

  if (!open) return null;

  const notFound = error instanceof ApiRequestError && error.status === 404;

  return (
    <dialog
      {...dialogProps}
      aria-modal="true"
      aria-labelledby={titleId}
      className={cn(
        'fixed inset-0 m-0 flex size-full max-h-none max-w-none items-center justify-center bg-transparent p-0 text-foreground sm:p-6',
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

        {service && <ServiceBookingBar service={service} />}
      </div>
    </dialog>
  );
}
