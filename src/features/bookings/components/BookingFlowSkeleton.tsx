import { Skeleton } from '@/shared/components/ui/Skeleton';

/** While `me` and the wallet load: the shapes of the note field and the points ticket. */
export function BookingFlowSkeleton() {
  return (
    <div aria-busy="true" className="flex flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
      <span className="sr-only">جارٍ تجهيز الحجز</span>
      <div className="flex items-center gap-2.5">
        <Skeleton className="size-9 rounded-xl" />
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-3 w-3/4" />
        </div>
      </div>
      <Skeleton className="h-28 rounded-[18px]" />
      <Skeleton className="h-44 rounded-[20px]" />
    </div>
  );
}
