import { SearchInput } from '@/shared/components/ui/SearchInput';
import { Select } from '@/shared/components/ui/Select';
import { useBrowseServices } from '../api/services.queries';
import { CategoryFilterBar } from '../components/CategoryFilterBar';
import { ServiceDetailsDialog } from '../components/ServiceDetailsDialog';
import { ServiceResults } from '../components/ServiceResults';
import { ServiceResultsEmpty } from '../components/ServiceResultsEmpty';
import { ServiceTypeFilter } from '../components/ServiceTypeFilter';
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
        <form role="search" onSubmit={(event) => event.preventDefault()}>
          <SearchInput
            appearance="large"
            label="ابحث عن مهارة أو خدمة"
            placeholder="ابحث عن مهارة أو خدمة (برمجة، تصميم، لغات…)"
            value={params.q}
            onChange={filters.setSearch}
            maxLength={100}
          />
        </form>
        <CategoryFilterBar
          categories={categories.data}
          isPending={categories.isPending}
          isError={categories.isError}
          onRetry={() => void categories.refetch()}
          activeCategoryId={activeCategoryId}
          onSelect={filters.setCategory}
        />
      </header>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {total !== undefined && !results.isPlaceholderData && (
            <>
              {servicesCount(total)}
              {activeCategory && <> في «{activeCategory.nameAr}»</>}
            </>
          )}
        </p>
        <div className="flex flex-col gap-3 min-[480px]:flex-row min-[480px]:items-center">
          <ServiceTypeFilter
            value={params.type}
            onChange={filters.setType}
            className="min-[480px]:w-[340px]"
          />
          <Select
            label="ترتيب النتائج"
            hideLabel
            options={SORT_OPTIONS}
            value={params.sort}
            onChange={filters.setSort}
            className="min-[480px]:w-44 [&_button]:h-11 [&_button]:rounded-[14px]"
          />
        </div>
      </div>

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

      <ServiceDetailsDialog serviceId={params.service} onClose={filters.closeService} />
    </div>
  );
}
