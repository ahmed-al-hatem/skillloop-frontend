import { Skeleton } from '@/shared/components/ui/Skeleton';

/** Three service cards of «خدماتي» while my services load: category, title, text and price rows. */
export function MyServicesSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="جارٍ التحميل"
      className="grid gap-5 md:grid-cols-2 lg:grid-cols-3"
    >
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="flex min-h-52 flex-col gap-4 rounded-[20px] border border-border-subtle bg-surface-raised p-5"
        >
          <div className="flex items-center justify-between">
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-6.5 w-20 rounded-lg" />
          </div>
          <Skeleton className="h-5 w-3/4" />
          <div className="flex flex-col gap-2">
            <Skeleton className="h-3.5 w-full" />
            <Skeleton className="h-3.5 w-4/5" />
          </div>
          <div className="mt-auto flex items-center justify-between border-t border-border-subtle pt-4">
            <Skeleton className="h-5 w-28" />
            <Skeleton className="h-8 w-18 rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  );
}
