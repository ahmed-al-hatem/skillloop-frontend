import { Skeleton } from '@/shared/components/ui/Skeleton';

/** Placeholder with the same layout and height as `ServiceCard`. */
export function ServiceCardSkeleton() {
  return (
    <div className="flex h-full flex-col gap-3 rounded-[20px] border border-border-subtle bg-surface-raised px-3 py-4">
      <div className="flex items-center justify-between">
        <Skeleton className="h-6 w-24" />
        <Skeleton className="h-7 w-20 rounded-[9px]" />
      </div>
      <div className="flex min-h-11 flex-col gap-2">
        <Skeleton className="h-4 w-4/5" />
        <Skeleton className="h-4 w-1/2" />
      </div>
      <div className="flex items-center gap-2">
        <Skeleton className="size-9 rounded-full" />
        <Skeleton className="h-4 w-24" />
      </div>
      <Skeleton className="ms-11 h-4 w-28" />
      <div className="mt-auto flex items-end justify-between pt-1">
        <Skeleton className="h-8 w-28 rounded-xl" />
        <Skeleton className="h-8 w-20" />
      </div>
    </div>
  );
}
