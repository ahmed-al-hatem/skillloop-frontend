import { Skeleton } from '@/shared/components/ui/Skeleton';

/** Loading layout of the details dialog (same blocks as `ServiceDetailsContent`). */
export function ServiceDetailsSkeleton() {
  return (
    <div aria-busy="true">
      <div className="flex flex-col gap-3 bg-band px-5 pt-5 pb-6 sm:px-6">
        <div className="flex gap-2">
          <Skeleton className="h-8 w-28 rounded-full" />
          <Skeleton className="h-8 w-24 rounded-full" />
        </div>
        <Skeleton className="h-7 w-4/5" />
        <Skeleton className="h-4 w-40" />
      </div>
      <div className="flex flex-col gap-6 px-5 py-5 sm:px-6">
        <Skeleton className="h-20 rounded-2xl" />
        <div className="grid grid-cols-3 gap-2">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-16 rounded-2xl" />
          ))}
        </div>
        <div className="flex flex-col gap-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-11/12" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      </div>
    </div>
  );
}
