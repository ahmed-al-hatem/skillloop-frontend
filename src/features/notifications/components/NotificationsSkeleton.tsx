import { Skeleton } from '@/shared/components/ui/Skeleton';

/** One group of placeholder rows, the same shape as the loaded list. */
export function NotificationsSkeleton() {
  return (
    <div aria-busy="true" aria-label="جارٍ تحميل الإشعارات" className="flex flex-col gap-2.5">
      <Skeleton className="h-6.5 w-16 rounded-full" />
      <div className="divide-y divide-border-subtle overflow-hidden rounded-[20px] border border-border bg-card">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="flex items-start gap-3.5 px-4 py-4 sm:px-5">
            <Skeleton className="size-11 flex-none rounded-2xl" />
            <div className="flex flex-1 flex-col gap-2 pt-1">
              <div className="flex justify-between gap-3">
                <Skeleton className="h-4 w-[45%]" />
                <Skeleton className="hidden h-3 w-16 sm:block" />
              </div>
              <Skeleton className="h-3 w-[85%]" />
              <Skeleton className="h-3 w-[60%]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
