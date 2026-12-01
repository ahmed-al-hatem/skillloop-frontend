import { MAX_ACTIVE_SERVICES, MyServiceCard, useMyServices } from '@/features/services';
import { EmptyState } from '@/shared/components/EmptyState';
import { ErrorState } from '@/shared/components/ErrorState';
import { Skeleton } from '@/shared/components/ui/Skeleton';

/**
 * «خدماتي» on the «الملف» tab: my ACTIVE and PAUSED services (`GET /me/services`). Archived ones
 * are gone for the member («حذف» = archive, plan §2 #6). Adding and editing come with the
 * service wizard (plan 1.10).
 */
export function MyServicesSection() {
  const { data, isPending, isError, error, refetch, isRefetching } = useMyServices({
    pageSize: 50,
  });
  const services = data?.data.filter((service) => service.status !== 'ARCHIVED') ?? [];
  const active = services.filter((service) => service.status === 'ACTIVE').length;

  return (
    <section
      aria-labelledby="my-services-title"
      className="flex flex-col gap-4 rounded-[14px] border border-border bg-surface-raised p-5"
    >
      <div className="flex items-baseline justify-between gap-2">
        <h2 id="my-services-title" className="text-lg font-bold">
          خدماتي
        </h2>
        {data && (
          <span className="text-sm text-muted-foreground">
            <bdi dir="ltr" className="font-latin">
              {active} / {MAX_ACTIVE_SERVICES}
            </bdi>{' '}
            نشطة
          </span>
        )}
      </div>

      {isPending ? (
        <div aria-busy="true" className="grid gap-3 sm:grid-cols-2">
          {[0, 1].map((i) => (
            <Skeleton key={i} className="h-40 rounded-xl" />
          ))}
        </div>
      ) : isError ? (
        <ErrorState error={error} onRetry={() => void refetch()} isRetrying={isRefetching} />
      ) : services.length === 0 ? (
        <EmptyState
          title="لم تضف خدمات بعد"
          description="أضف خدمتك الأولى ليجدك من يحتاج مهاراتك، وتحصل على نقاط هدية."
        />
      ) : (
        <ul aria-label="خدماتي" className="grid gap-3 sm:grid-cols-2">
          {services.map((service) => (
            <li key={service.id}>
              <MyServiceCard service={service} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
