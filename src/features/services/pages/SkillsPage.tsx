import { SearchInput } from '@/shared/components/ui/SearchInput';
import { useBrowseServices } from '../api/services.queries';
import { CategoryFilterBar } from '../components/CategoryFilterBar';
import { ServiceDetailsDialog } from '../components/ServiceDetailsDialog';
import { ServiceResults } from '../components/ServiceResults';
import { ServiceResultsEmpty } from '../components/ServiceResultsEmpty';
import { ServiceTypeFilter } from '../components/ServiceTypeFilter';
import { SortMenu } from '../components/SortMenu';
import { useSkillsFilters } from '../hooks/useSkillsFilters';
import { servicesCount, SORT_OPTIONS } from '../lib/serviceLabels';

/**
 * "المهارات والخدمات": browse active services (`GET /services`).
 * Filters live in the URL (see `useSkillsFilters`), so home-page and footer links,
 * refresh and shared links all open the same view. Details open in a dialog (`?service=`).
 */
export function SkillsPage() {
  const filters = useSkillsFilters();
  const { params, query, categories, activeCategoryId } = filters;
  const results = useBrowseServices(query, { enabled: !filters.isResolvingCategory });

  const services = results.data?.pages.flatMap((page) => page.data) ?? [];
  const total = results.data?.pages[0]?.meta.total;
  const activeCategory = categories.data?.find((c) => c.id === activeCategoryId);

  return (
    <div className="mx-auto flex w-full max-w-[1180px] flex-col gap-6 px-4 pt-6 pb-16 sm:px-6 md:pt-10">
      <header className="flex flex-col gap-5 sm:gap-6">
        <h1 className="text-3xl leading-tight font-bold tracking-tight sm:text-4xl lg:text-5xl lg:leading-[1.4]">
          المهارات والخدمات
        </h1>
        {/* Search, then (at its end side) the type filter and the sort menu. */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <form
            role="search"
            onSubmit={(event) => event.preventDefault()}
            className="min-w-0 flex-1"
          >
            <SearchInput
              appearance="large"
              label="ابحث عن مهارة أو خدمة"
              placeholder="ابحث عن مهارة أو خدمة (برمجة، تصميم، لغات…)"
              value={params.q}
              onChange={filters.setSearch}
              maxLength={100}
            />
          </form>
          <div className="flex items-center gap-3">
            <ServiceTypeFilter
              value={params.type}
              onChange={filters.setType}
              className="flex-1 lg:w-[340px] lg:flex-none"
            />
            <SortMenu
              options={SORT_OPTIONS}
              value={params.sort}
              onChange={filters.setSort}
              defaultValue="rating"
            />
          </div>
        </div>
        <CategoryFilterBar
          categories={categories.data}
          isPending={categories.isPending}
          isError={categories.isError}
          onRetry={() => void categories.refetch()}
          activeCategoryId={activeCategoryId}
          onSelect={filters.setCategory}
        />
      </header>

      <p className="-mt-2 min-h-5 text-sm text-muted-foreground" aria-live="polite">
        {total !== undefined && !results.isPlaceholderData && (
          <>
            {servicesCount(total)}
            {activeCategory && <> في «{activeCategory.nameAr}»</>}
          </>
        )}
      </p>

      <ServiceResults
        services={services}
        isPending={results.isPending}
        isError={results.isError}
        error={results.error}
        onRetry={() => void results.refetch()}
        isRetrying={results.isRefetching}
        isUpdating={results.isPlaceholderData}
        hasNextPage={results.hasNextPage}
        isFetchingNextPage={results.isFetchingNextPage}
        onLoadMore={() => void results.fetchNextPage()}
        serviceHref={filters.serviceHref}
        empty={
          <ServiceResultsEmpty
            hasFilters={filters.hasFilters}
            query={params.q}
            categoryName={activeCategory?.nameAr}
            onClearFilters={filters.clearFilters}
          />
        }
      />

      <ServiceDetailsDialog
        serviceId={params.service}
        booking={params.book === '1'}
        onBook={filters.openBooking}
        onCloseBooking={filters.closeBooking}
        onClose={filters.closeService}
      />
    </div>
  );
}
