import { Skeleton } from '@/shared/components/ui/Skeleton';

/** Placeholder with the dispute page's shape while it loads. */
export function DisputePageSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="جارٍ تحميل النزاع"
      className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]"
    >
      <div className="flex flex-col gap-4">
        <Skeleton className="h-40 w-full rounded-xl" />
        <Skeleton className="h-48 w-full rounded-xl" />
        <Skeleton className="h-36 w-full rounded-xl" />
      </div>
      <Skeleton className="h-72 w-full rounded-xl" />
    </div>
  );
}
