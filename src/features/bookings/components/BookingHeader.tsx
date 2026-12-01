import type { ReactNode } from 'react';
import { Avatar } from '@/shared/components/ui/Avatar';
import { PointsAmount } from '@/shared/components/ui/PointsAmount';
import { VerifiedBadge } from '@/shared/components/ui/VerifiedBadge';
import { cn } from '@/shared/lib/cn';
import type { BookingFlowService } from '../hooks/useBookingFlow';
import { bandIconButtonClass } from '../lib/bookingUi';
import { BookingIcon } from './BookingIcon';
import { BookingStepper } from './BookingStepper';

export type BookingHeaderProps = {
  service: BookingFlowService;
  titleId: string;
  /** Large faded category icon, as on the service details header. Decoration only. */
  decoration?: ReactNode;
  /** `full`: stepper, big title and fact chips (ready / sending). `compact`: one row (blocked states). */
  variant: 'full' | 'compact';
  onBack: () => void;
  onClose: () => void;
  /** Back and close are disabled while the request is on its way. */
  locked?: boolean;
  /** Compact only: the price at the end of the row. */
  showPrice?: boolean;
};

/** Lavender band on top of the booking step, matching the service details header. */
export function BookingHeader({
  service,
  titleId,
  decoration,
  variant,
  onBack,
  onClose,
  locked = false,
  showPrice = false,
}: BookingHeaderProps) {
  const { provider } = service;
  const full = variant === 'full';

  return (
    <header
      className={cn(
        // Dark `band` is almost the dialog's own color, so dark mode uses the purple tint instead.
        'relative flex shrink-0 flex-col overflow-hidden bg-accent px-4 pt-3 sm:px-6 sm:pt-4 light:bg-band',
        full ? 'gap-4 pb-5 sm:gap-[18px] sm:pb-6' : 'gap-3 pb-4 sm:pb-5',
      )}
    >
      {/* Full header only: in the compact row it would sit behind the price chip. */}
      {full && decoration && (
        <span className="pointer-events-none absolute end-2 -bottom-8 size-36 -rotate-12 opacity-15 [&>*]:size-full">
          {decoration}
        </span>
      )}

      <div className="relative flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          disabled={locked}
          aria-label="رجوع إلى تفاصيل الخدمة"
          className={bandIconButtonClass}
        >
          <BookingIcon name="arrowBack" strokeWidth={2} />
        </button>
        <div className="flex min-w-0 flex-1 justify-center sm:justify-start">
          {full && <BookingStepper />}
        </div>
        <button
          type="button"
          onClick={onClose}
          disabled={locked}
          aria-label="إغلاق"
          className={bandIconButtonClass}
        >
          <BookingIcon name="close" strokeWidth={2} />
        </button>
      </div>

      {full ? (
        <div className="relative flex flex-col gap-2.5">
          <span className="text-[13px] font-bold text-primary">أنت على وشك حجز</span>
          <h2
            id={titleId}
            tabIndex={-1}
            className="pe-10 text-xl leading-snug font-extrabold text-balance outline-none sm:pe-16 sm:text-2xl"
          >
            {service.title}
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex h-10 items-center gap-2 rounded-full bg-surface ps-1 pe-3.5 text-sm font-bold">
              <Avatar
                name={provider.fullName}
                src={provider.photoUrl}
                decorative
                className="size-8 text-sm"
              />
              <span className="truncate">{provider.fullName}</span>
              {provider.hasVerifiedBadge && <VerifiedBadge />}
            </span>
            {service.facts.map((fact) => (
              <span
                key={fact}
                className="inline-flex h-8 items-center rounded-full bg-surface/70 px-3 text-[13px]"
              >
                {fact}
              </span>
            ))}
          </div>
        </div>
      ) : (
        <div className="relative flex items-center gap-3">
          <Avatar
            name={provider.fullName}
            src={provider.photoUrl}
            decorative
            className="size-12 border-3 border-surface text-lg"
          />
          <div className="flex min-w-0 flex-1 flex-col">
            <h2
              id={titleId}
              tabIndex={-1}
              className="text-[15px] leading-relaxed font-extrabold outline-none sm:text-lg"
            >
              {service.title}
            </h2>
            <span className="text-xs text-muted-foreground sm:text-[13px]">
              {[provider.fullName, ...service.facts].join(' · ')}
            </span>
          </div>
          {showPrice && (
            <span className="inline-flex h-9 shrink-0 items-center rounded-full bg-surface px-3 font-extrabold">
              <PointsAmount
                value={service.pricePoints}
                size="sm"
                className="gap-1 [&>img]:size-5"
              />
            </span>
          )}
        </div>
      )}
    </header>
  );
}
