import { Skeleton } from '@/shared/components/ui/Skeleton';

/** Four placeholder review cards while the reviews load (design `ProfileMeReviewsLoading`). */
export function ReviewListSkeleton() {
  return (
    <div aria-busy="true" aria-label="جارٍ التحميل" className="grid gap-3 md:grid-cols-2">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="flex flex-col gap-2.5 rounded-[14px] border border-border p-4">
          <div className="flex items-center gap-3">
            <Skeleton className="size-10 flex-none rounded-full" />
            <div className="flex flex-1 flex-col gap-1.5">
              <Skeleton className="h-3.25 w-2/5" />
              <Skeleton className="h-2.5 w-1/4" />
            </div>
          </div>
          <Skeleton className="h-3 w-[90%]" />
          <Skeleton className="h-3 w-[70%]" />
        </div>
      ))}
    </div>
  );
}
