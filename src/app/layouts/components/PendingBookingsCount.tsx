import { usePendingProviderCount } from '@/features/bookings';

/** Booking requests waiting for my answer, as a pill on «حجوزاتي». Nothing while 0 or loading. */
export function PendingBookingsCount() {
  const count = usePendingProviderCount();
  if (!count) return null;
  return (
    <span className="ms-auto inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-primary px-1.5 font-latin text-xs font-bold text-primary-foreground">
      {count}
      <span className="sr-only"> طلبات بانتظار ردّك</span>
    </span>
  );
}
