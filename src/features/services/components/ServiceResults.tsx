import type { ReactNode } from 'react';
import { ErrorState } from '@/shared/components/ErrorState';
import { Button } from '@/shared/components/ui/Button';
import { cn } from '@/shared/lib/cn';
import type { ServiceCard as ServiceCardData } from '../schemas/service.schema';
import { ServiceCard } from './ServiceCard';
import { ServiceCardSkeleton } from './ServiceCardSkeleton';

const SKELETON_CARDS = 8;

/** 1 column on phones, then 2 / 3 / 4 — cards stay close to the 250px of the design. */
const GRID = 'grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4';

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
        {services.map((service) => (
          <li key={service.id}>
            <ServiceCard service={service} href={serviceHref(service.id)} />
          </li>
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
