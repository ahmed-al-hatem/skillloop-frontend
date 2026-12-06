import { SearchInput } from '@/shared/components/ui/SearchInput';
import { useMediaQuery } from '@/shared/hooks/useMediaQuery';
import { cn } from '@/shared/lib/cn';
import { uniqueById } from '@/shared/lib/uniqueById';
import { useBrowseServices } from '../api/services.queries';
import { CategoryFilterBar } from '../components/CategoryFilterBar';
import { DeferredServiceDetailsDialog } from '../components/DeferredServiceDetailsDialog';
import { ServiceResults } from '../components/ServiceResults';
import { ServiceResultsEmpty } from '../components/ServiceResultsEmpty';
import { ServiceTypeFilter } from '../components/ServiceTypeFilter';
import { SortMenu } from '../components/SortMenu';
import { useSkillsFilters } from '../hooks/useSkillsFilters';
import { SORT_OPTIONS, servicesCount } from '../lib/serviceLabels';

/** Same centered width and side margins for the header and the (full-bleed) results band. */
const PAGE_WIDTH = 'mx-auto w-full max-w-[1180px] px-4 sm:px-6';

/**
 * "المهارات والخدمات": browse active services (`GET /services`).
 * Filters live in the URL (see `useSkillsFilters`), so home-page and footer links,
 * refresh and shared links all open the same view. Details open in a dialog (`?service=`).
 */
export function SkillsPage() {
  const filters = useSkillsFilters();
  const { params, query, categories, activeCategoryId } = filters;
  const results = useBrowseServices(query, { enabled: !filters.isResolvingCategory });

  // Page numbers: a service added or re-ranked between two «عرض المزيد» could come back twice.
  const services = uniqueById(results.data?.pages.flatMap((page) => page.data) ?? []);
  const activeCategory = categories.data?.find((c) => c.id === activeCategoryId);
  // Hidden while the first page loads; kept from the previous filters while new results load.
  const total = results.data?.pages[0]?.meta.total;
  const isDesktop = useMediaQuery('(min-width: 1024px)');

  const sortMenu = (
    <SortMenu options={SORT_OPTIONS} value={params.sort} onChange={filters.setSort} withLabel />
  );
  const categoryBar = (
    <CategoryFilterBar
      categories={categories.data}
      isPending={categories.isPending}
      isError={categories.isError}
      onRetry={() => void categories.refetch()}
      activeCategoryId={activeCategoryId}
      onSelect={filters.setCategory}
    />
  );

  return (
    <div className="flex w-full flex-col pt-6 md:pt-10">
      <title>المهارات والخدمات · SkillLoop</title>
      <div className={cn(PAGE_WIDTH, 'pb-4')}>
        <header className="flex flex-col gap-5 sm:gap-6">
          <h1 className="text-2xl leading-tight font-bold tracking-tight sm:text-3xl lg:text-4xl lg:leading-[1.4]">
            المهارات والخدمات
          </h1>
          {/* Mobile and tablet: search · type + sort · categories (unchanged).
              Desktop: search · categories · type with the labelled sort beside it,
              and the results count at the end. Rendered in visual order,
              so keyboard focus follows what the user sees. */}
          <form role="search" onSubmit={(event) => event.preventDefault()} className="min-w-0">
            <SearchInput
              appearance="large"
              label="ابحث عن مهارة أو خدمة"
              placeholder="ابحث عن مهارة أو خدمة (برمجة، تصميم، لغات…)"
              value={params.q}
              onChange={filters.setSearch}
              maxLength={100}
              className="lg:h-11"
            />
          </form>
          {isDesktop ? (
            <>
              {categoryBar}
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <ServiceTypeFilter
                    value={params.type}
                    onChange={filters.setType}
                    className="w-[340px]"
                  />
                  {sortMenu}
                </div>
                {total !== undefined && (
                  <p role="status" className="text-sm text-muted-foreground">
                    {servicesCount(total)}
                  </p>
                )}
              </div>
            </>
          ) : (
            <>
              <div className="-mt-2 flex items-center gap-3 sm:-mt-3">
                <ServiceTypeFilter
                  value={params.type}
                  onChange={filters.setType}
                  className="flex-1"
                />
                {sortMenu}
              </div>
              {categoryBar}
            </>
          )}
        </header>
      </div>

      {/* Full-width grey band behind the cards (Figma: 16px vertical padding, #F7F7F7).
          It runs on under the footer (its 32px top margin + 35px rounded corners), so the
          footer sits on the grey band instead of a white strip. */}
      <section
        className="-mb-[67px] bg-results-band pt-4 pb-[83px]"
        aria-labelledby="skills-results-title"
      >
        <h2 id="skills-results-title" className="sr-only">
          نتائج البحث
        </h2>
        <div className={PAGE_WIDTH}>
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
        </div>
      </section>

      <DeferredServiceDetailsDialog
        serviceId={params.service}
        booking={params.book === '1'}
        onBook={filters.openBooking}
        onCloseBooking={filters.closeBooking}
        onClose={filters.closeService}
      />
    </div>
  );
}
