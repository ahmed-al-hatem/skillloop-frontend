import { usePendingProviderCount } from '@/features/bookings';

/**
 * Count of clients' booking requests waiting for my answer, on the «حجوزاتي» tab (design
 * `ProfileMe`). Hidden while loading or when there are none.
 */
export function PendingRequestsBadge() {
  const count = usePendingProviderCount();
  if (!count) return null;

  return (
    <span
      aria-label={`${count} طلبات تنتظر ردك`}
      className="min-w-5 rounded-full bg-primary px-1.5 text-center font-latin text-[11px] leading-5 font-bold text-primary-foreground"
    >
      {count}
    </span>
  );
}
