import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router';
import { MyServiceCard, ServiceWizardDialog, useMyServices } from '@/features/services';
import { ErrorState } from '@/shared/components/ErrorState';
import { Skeleton } from '@/shared/components/ui/Skeleton';
import { AddServiceCard } from './AddServiceCard';

/** From this many services on, the «+» card is hidden. */
const MAX_MY_SERVICES = 3;

/** `ROUTES.myServices` (`/me#my-services`) scrolls here, e.g. from «قدّم خدمة واكسب» in booking. */
const SECTION_ID = 'my-services';

/**
 * «خدماتي» on the «الملف» tab: my ACTIVE and PAUSED services (`GET /me/services`). Archived ones
 * are gone for the member («حذف» = archive, plan §2 #6). While there are fewer than
 * `MAX_MY_SERVICES`, the dashed «+» card after the last one opens the service wizard.
 * Opened with `#my-services`, the page scrolls here once the list has loaded.
 */
export function MyServicesSection() {
  const { data, isPending, isError, error, refetch, isRefetching } = useMyServices({
    pageSize: 50,
  });
  const services = data?.data.filter((service) => service.status !== 'ARCHIVED') ?? [];
  const [adding, setAdding] = useState(false);
  const { hash, key } = useLocation();
  const titleRef = useRef<HTMLHeadingElement>(null);

  // Wait for the list: scrolling while the skeletons are up would land short of the cards.
  useEffect(() => {
    if (hash !== `#${SECTION_ID}` || isPending) return;
    const frame = requestAnimationFrame(() => {
      titleRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      titleRef.current?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
    // `key` changes on every navigation, so the same link scrolls again.
  }, [hash, key, isPending]);

  return (
    <section id={SECTION_ID} aria-labelledby="my-services-title" className="flex flex-col gap-4">
      <h2
        ref={titleRef}
        id="my-services-title"
        tabIndex={-1}
        className="scroll-mt-24 text-lg font-bold focus:outline-none"
      >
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
          {services.length < MAX_MY_SERVICES && (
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
