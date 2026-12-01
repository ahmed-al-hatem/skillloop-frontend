import { Skeleton } from '@/shared/components/ui/Skeleton';

/** Four placeholder rows while the bookings load. */
export function BookingListSkeleton() {
  return (
    <div aria-busy="true" aria-label="جارٍ التحميل" className="flex flex-col gap-2.5">
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          className="flex min-h-[76px] items-center gap-3.5 rounded-xl border border-border p-3.5"
        >
          <Skeleton className="size-11 flex-none rounded-full" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-3.5 w-[45%]" />
            <Skeleton className="h-3 w-[30%]" />
          </div>
          <Skeleton className="h-6.5 w-[70px] rounded-full" />
        </div>
      ))}
    </div>
  );
}
