import { useCallback } from 'react';
import { useSearchParams } from 'react-router';
import { ServiceDetailsDialog, useSearchServices } from '@/features/services';
import { EmptyState } from '@/shared/components/EmptyState';
import { ErrorState } from '@/shared/components/ErrorState';
import { Skeleton } from '@/shared/components/ui/Skeleton';
import { HOME_SERVICES_SEARCH, pickTopProviderServices } from '../lib/homeReviews';
import { ProviderCard } from './ProviderCard';
import { SectionHeading } from './SectionHeading';

const FEATURED_COUNT = 3;

/**
 * "رواد ال Loop": one of the highest-rated active services per provider.
 * Opening a service preserves the home page and gives the dialog a shareable URL.
 */
export function FeaturedProvidersSection() {
  const [searchParams, setSearchParams] = useSearchParams();
  const services = useSearchServices(HOME_SERVICES_SEARCH);
  const featured = pickTopProviderServices(services.data?.data ?? [], FEATURED_COUNT);
  const serviceId = searchParams.get('service') ?? undefined;
  const booking = searchParams.get('book') === '1';

  const update = useCallback(
    (change: (next: URLSearchParams) => void, replace: boolean) =>
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          change(next);
          return next;
        },
        { replace, preventScrollReset: true },
      ),
    [setSearchParams],
  );

  return (
    <section aria-labelledby="featured-title" className="px-4 py-8 sm:px-6">
      <SectionHeading id="featured-title" title="رواد ال Loop" />
      <div className="mx-auto mt-4 max-w-[1194px]" aria-busy={services.isPending}>
        {services.isPending ? (
          <div className="flex flex-wrap justify-center gap-6">
            {Array.from({ length: FEATURED_COUNT }, (_, i) => (
              <Skeleton key={i} className="h-[185px] w-full max-w-[300px] rounded-[21px]" />
            ))}
          </div>
        ) : services.isError ? (
          <ErrorState
            error={services.error}
            onRetry={() => void services.refetch()}
            isRetrying={services.isRefetching}
          />
        ) : featured.length === 0 ? (
          <EmptyState title="لا توجد خدمات بعد" description="ستظهر هنا خدمات الأعضاء عند نشرها." />
        ) : (
          <ul className="flex flex-wrap items-stretch justify-center gap-6">
            {featured.map((service) => (
              <li key={service.id} className="flex w-full max-w-[300px] sm:w-[300px]">
                <ProviderCard service={service} />
              </li>
            ))}
          </ul>
        )}
      </div>

      <ServiceDetailsDialog
        serviceId={serviceId}
        booking={booking}
        // Booking adds a history entry, so Back returns to the details (as on the skills page).
        onBook={() => update((next) => next.set('book', '1'), false)}
        onCloseBooking={() => update((next) => next.delete('book'), true)}
        onClose={() =>
          update((next) => {
            next.delete('service');
            next.delete('book');
          }, true)
        }
      />
    </section>
  );
}
