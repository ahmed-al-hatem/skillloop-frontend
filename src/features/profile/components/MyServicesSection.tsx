import { useState } from 'react';
import {
  activeServicesCount,
  MyServiceCard,
  ServiceWizardDialog,
  useMyServices,
} from '@/features/services';
import { EmptyState } from '@/shared/components/EmptyState';
import { ErrorState } from '@/shared/components/ErrorState';
import { Button } from '@/shared/components/ui/Button';
import { Skeleton } from '@/shared/components/ui/Skeleton';

/**
 * «خدماتي» on the «الملف» tab: my ACTIVE and PAUSED services (`GET /me/services`). Archived ones
 * are gone for the member («حذف» = archive, plan §2 #6). «أضف خدمة» opens the service wizard.
 */
export function MyServicesSection() {
  const { data, isPending, isError, error, refetch, isRefetching } = useMyServices({
    pageSize: 50,
  });
  const services = data?.data.filter((service) => service.status !== 'ARCHIVED') ?? [];
  const active = services.filter((service) => service.status === 'ACTIVE').length;
  const [adding, setAdding] = useState(false);
  const addButton = (
    <Button size="sm" onClick={() => setAdding(true)}>
      أضف خدمة
    </Button>
  );

  return (
    <section
      aria-labelledby="my-services-title"
      className="flex flex-col gap-4 rounded-[14px] border border-border bg-surface-raised p-5"
    >
      <div className="flex items-baseline justify-between gap-2">
        <h2 id="my-services-title" tabIndex={-1} className="text-lg font-bold focus:outline-none">
          خدماتي
        </h2>
        <div className="flex items-center gap-3">
          {data && (
            <span className="text-sm text-muted-foreground">{activeServicesCount(active)}</span>
          )}
          {services.length > 0 && addButton}
        </div>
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
          action={addButton}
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

      {adding && <ServiceWizardDialog onClose={() => setAdding(false)} />}
    </section>
  );
}
