import { useSearchServices } from '@/features/services';
import { EmptyState } from '@/shared/components/EmptyState';
import { ErrorState } from '@/shared/components/ErrorState';
import { Skeleton } from '@/shared/components/ui/Skeleton';
import { FEATURED_COUNT, FEATURED_SEARCH, pickFeaturedServices } from '../lib/featured';
import { ProviderCard } from './ProviderCard';
import { SectionHeading } from './SectionHeading';

export function FeaturedProvidersSection() {
  const { data, isPending, isError, error, refetch, isRefetching } =
    useSearchServices(FEATURED_SEARCH);
  const featured = pickFeaturedServices(data?.data ?? []);

  return (
    <section aria-labelledby="featured-title" className="px-4 py-8 sm:px-6">
      <SectionHeading id="featured-title" title="مقدمو المهارات المميزون" />
      <div className="mx-auto mt-4 max-w-[1194px]" aria-busy={isPending}>
        {isPending ? (
          <ul className="flex flex-wrap justify-center gap-4">
            {Array.from({ length: FEATURED_COUNT }, (_, i) => (
              <li key={i} className="w-full max-w-[300px] sm:w-[300px]">
                <Skeleton className="h-[185px] rounded-[21px]" />
              </li>
            ))}
          </ul>
        ) : isError ? (
          <ErrorState error={error} onRetry={() => void refetch()} isRetrying={isRefetching} />
        ) : featured.length === 0 ? (
          <EmptyState title="لا يوجد مقدمو خدمات بعد" description="كن أول من يعرض مهارته!" />
        ) : (
          <ul className="flex flex-wrap items-stretch justify-center gap-4">
            {featured.map((service) => (
              <li key={service.provider.id} className="flex w-full max-w-[300px] sm:w-[300px]">
                <ProviderCard provider={service.provider} skill={service.title} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
