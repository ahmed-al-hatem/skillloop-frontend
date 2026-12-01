import { Skeleton } from '@/shared/components/ui/Skeleton';

/** Placeholder with the same layout and height as `ServiceCard`. */
export function ServiceCardSkeleton() {
  return (
    <div className="flex h-full flex-col gap-4 rounded-[20px] border border-border-subtle bg-surface-raised p-5">
      <div className="flex items-center justify-between">
        <Skeleton className="h-5 w-24" />
        <Skeleton className="h-7 w-20 rounded-[9px]" />
      </div>
      <div className="flex min-h-14 flex-col gap-2">
        <Skeleton className="h-5 w-4/5" />
        <Skeleton className="h-5 w-1/2" />
      </div>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Skeleton className="size-9 rounded-full" />
          <Skeleton className="h-4 w-24" />
        </div>
        <Skeleton className="h-4 w-14" />
      </div>
      <div className="mt-auto flex items-center justify-between border-t border-border-subtle pt-4">
        <Skeleton className="h-6 w-24" />
        <Skeleton className="h-9 w-28 rounded-xl" />
      </div>
    </div>
  );
}
