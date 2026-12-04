import type { ReactNode } from 'react';
import { ErrorState } from '@/shared/components/ErrorState';
import { Reveal } from '@/shared/components/Reveal';
import { Button } from '@/shared/components/ui/Button';
import { cn } from '@/shared/lib/cn';
import type { ServiceCard as ServiceCardData } from '../schemas/service.schema';
import { ServiceCard } from './ServiceCard';
import { ServiceCardSkeleton } from './ServiceCardSkeleton';

const SKELETON_CARDS = 6;

/**
 * 1 column on phones, 2 on tablets, 3 from `lg` up (never more). A real grid, so an
 * incomplete last row keeps the cards at the start side and leaves the rest empty.
 */
const GRID = 'grid grid-cols-1 gap-6 min-[560px]:grid-cols-2 lg:grid-cols-3';

export type ServiceResultsProps = {
  services: ServiceCardData[];
  isPending: boolean;
  isError: boolean;
  error: unknown;
  onRetry: () => void;
  isRetrying: boolean;
  /** New filters are loading while the old results stay on screen. */
  isUpdating: boolean;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  onLoadMore: () => void;
  serviceHref: (id: string) => string;
  /** Shown when the list is empty; depends on the active filters (see `SkillsPage`). */
  empty: ReactNode;
};

/** The services grid with its loading, error, empty and "load more" states. */
export function ServiceResults({
  services,
  isPending,
  isError,
  error,
  onRetry,
  isRetrying,
  isUpdating,
  hasNextPage,
  isFetchingNextPage,
  onLoadMore,
  serviceHref,
  empty,
}: ServiceResultsProps) {
  if (isPending) {
    return (
      <ul className={GRID} aria-busy="true" aria-label="جارٍ تحميل الخدمات">
        {Array.from({ length: SKELETON_CARDS }, (_, i) => (
          <li key={i}>
            <ServiceCardSkeleton />
          </li>
        ))}
      </ul>
    );
  }

  if (isError && services.length === 0) {
    return (
      <ErrorState
        title="تعذّر تحميل الخدمات"
        error={error}
        onRetry={onRetry}
        isRetrying={isRetrying}
      />
    );
  }

  if (services.length === 0) return empty;

  return (
    <div className="flex flex-col items-center gap-8">
      <ul
        className={cn(GRID, 'w-full transition-opacity duration-micro', isUpdating && 'opacity-60')}
        aria-busy={isUpdating}
      >
        {/* Each card fades in as it scrolls into view, staggered across a row of up to 3. */}
        {services.map((service, i) => (
          <Reveal as="li" key={service.id} index={i % 3}>
            <ServiceCard service={service} href={serviceHref(service.id)} />
          </Reveal>
        ))}
      </ul>
      {hasNextPage && (
        <Button
          variant="outline"
          size="lg"
          onClick={onLoadMore}
          isLoading={isFetchingNextPage}
          className="rounded-[14px] border-primary/40 bg-transparent px-8 text-base font-bold text-primary hover:bg-accent"
        >
          عرض المزيد
        </Button>
      )}
    </div>
  );
}
