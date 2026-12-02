import { useState } from 'react';
import { MyServiceCard, ServiceWizardDialog, useMyServices } from '@/features/services';
import { ErrorState } from '@/shared/components/ErrorState';
import { Skeleton } from '@/shared/components/ui/Skeleton';
import { AddServiceCard } from './AddServiceCard';

/** The «+» card shows while I have fewer services than this. The server still enforces its limit. */
const MAX_SERVICES_SHOWN = 3;

/**
 * «خدماتي» on the «الملف» tab: my ACTIVE and PAUSED services (`GET /me/services`). Archived ones
 * are gone for the member («حذف» = archive, plan §2 #6). The dashed «+» card after the last one
 * opens the service wizard.
 */
export function MyServicesSection() {
  const { data, isPending, isError, error, refetch, isRefetching } = useMyServices({
    pageSize: 50,
  });
  const services = data?.data.filter((service) => service.status !== 'ARCHIVED') ?? [];
  const [adding, setAdding] = useState(false);

  return (
    <section aria-labelledby="my-services-title" className="flex flex-col gap-4">
      <h2 id="my-services-title" tabIndex={-1} className="text-lg font-bold focus:outline-none">
        خدماتي
      </h2>

      {isPending ? (
        <div aria-busy="true" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-52 rounded-[20px]" />
          ))}
        </div>
      ) : isError ? (
        <ErrorState error={error} onRetry={() => void refetch()} isRetrying={isRefetching} />
      ) : (
        <ul aria-label="خدماتي" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <li key={service.id}>
              <MyServiceCard service={service} />
            </li>
          ))}
          {services.length < MAX_SERVICES_SHOWN && (
            <li>
              <AddServiceCard onClick={() => setAdding(true)} />
            </li>
          )}
        </ul>
      )}

      {adding && <ServiceWizardDialog onClose={() => setAdding(false)} />}
    </section>
  );
}
