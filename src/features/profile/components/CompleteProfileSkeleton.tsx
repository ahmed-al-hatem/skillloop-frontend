import { Skeleton } from '@/shared/components/ui/Skeleton';
import { cn } from '@/shared/lib/cn';

/** «أكمل ملفك» and «خطوتك التالية» while my services and links load: same shapes, no content. */
export function CompleteProfileSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="جارٍ التحميل"
      className="grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]"
    >
      <div className="flex flex-col-reverse items-start gap-5 rounded-3xl border border-border-subtle bg-surface-raised px-6.5 py-5 sm:flex-row sm:items-center">
        <div className="flex w-full flex-1 flex-col gap-3">
          <Skeleton className="h-6 w-1/2" />
          <Skeleton className="h-2 w-full max-w-90 rounded-full" />
          <Skeleton className="h-3.5 w-3/4" />
          <Skeleton className="h-10 w-32 rounded-xl" />
        </div>
        <Skeleton className="size-26 shrink-0 rounded-full" />
      </div>
      <div className="flex flex-col gap-3 rounded-[20px] border border-border-subtle bg-surface-raised px-5 py-4.5">
        <Skeleton className="h-4.5 w-28" />
        <Skeleton className="h-14 w-full rounded-[14px]" />
        <Skeleton className="h-3 w-12" />
        <div className="flex flex-wrap gap-2">
          {['w-20', 'w-24', 'w-28', 'w-22'].map((w) => (
            <Skeleton key={w} className={cn('h-7.5 rounded-full', w)} />
          ))}
        </div>
      </div>
    </div>
  );
}
