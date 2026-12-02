import { useCallback } from 'react';
import { useSearchParams } from 'react-router';
import { ServiceDetailsDialog } from '@/features/services';
import { FEATURED_PROVIDERS } from '../content/home.content';
import { ProviderCard } from './ProviderCard';
import { SectionHeading } from './SectionHeading';

const FEATURED_SERVICE_IDS = new Set(FEATURED_PROVIDERS.map((p) => p.serviceId));

/**
 * "رواد ال Loop": fixed, hand-picked providers (see `FEATURED_PROVIDERS`).
 * «عرض التفاصيل» opens the service details dialog right here (`/?service=<id>`), like on the
 * skills page; closing it keeps the visitor on the home page. Only these providers' services open.
 */
export function FeaturedProvidersSection() {
  const [searchParams, setSearchParams] = useSearchParams();
  const requested = searchParams.get('service') ?? undefined;
  const serviceId = requested && FEATURED_SERVICE_IDS.has(requested) ? requested : undefined;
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
      <ul className="mx-auto mt-4 flex max-w-[1194px] flex-wrap items-stretch justify-center gap-6">
        {FEATURED_PROVIDERS.map((provider) => (
          <li key={provider.id} className="flex w-full max-w-[300px] sm:w-[300px]">
            <ProviderCard provider={provider} />
          </li>
        ))}
      </ul>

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
