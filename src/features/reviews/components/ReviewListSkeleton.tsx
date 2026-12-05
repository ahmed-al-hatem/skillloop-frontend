import { Skeleton } from '@/shared/components/ui/Skeleton';

/** Four placeholder review rows while the reviews load (design `ProfileTabsV3`, loading). */
export function ReviewListSkeleton() {
  return (
    <div aria-busy="true" aria-label="جارٍ التحميل" className="flex flex-col gap-4 py-4.5">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="flex gap-3.5">
          <Skeleton className="size-12 flex-none rounded-full" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-3.5 w-[30%]" />
            <Skeleton className="h-3 w-[80%]" />
            <Skeleton className="h-5.5 w-[40%] rounded-[10px]" />
          </div>
        </div>
      ))}
    </div>
  );
}
