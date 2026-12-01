import { useCallback, useMemo } from 'react';
import { useLocation } from 'react-router';
import { findCategoryBySlug, useCategories } from '@/features/categories';
import { useListParams } from '@/shared/hooks/useListParams';
import type { SearchServicesParams, ServiceSort, ServiceType } from '../schemas/service.schema';
import { SKILLS_PAGE_SIZE, SkillsParamsSchema } from '../schemas/skills-params.schema';

/**
 * The skills page filters in one place: reads them from the URL, turns them into
 * `GET /services` params, and exposes one setter per control. UI components stay dumb.
 *
 * Category links come in two shapes and both work:
 * `?categoryId=<uuid>` (home page cards) and `?category=<slug>` (footer links).
 */
export function useSkillsFilters() {
  const { params, setParams } = useListParams(SkillsParamsSchema);
  const categories = useCategories();

  const slugCategory =
    params.category && categories.data
      ? findCategoryBySlug(categories.data, params.category)
      : undefined;
  const activeCategoryId = params.categoryId ?? slugCategory?.id;
  // A slug can only become an id once categories have loaded; wait instead of flashing "all".
  const isResolvingCategory = Boolean(
    !params.categoryId && params.category && categories.isPending,
  );

  const query: Omit<SearchServicesParams, 'page'> = useMemo(
    () => ({
      q: params.q || undefined,
      categoryId: activeCategoryId,
      type: params.type,
      sort: params.sort,
      pageSize: SKILLS_PAGE_SIZE,
    }),
    [params.q, activeCategoryId, params.type, params.sort],
  );

  const setCategory = useCallback(
    (categoryId: string | undefined) => setParams({ categoryId, category: undefined }),
    [setParams],
  );
  // Typing replaces the history entry, so Back doesn't step through every search.
  const setSearch = useCallback((q: string) => setParams({ q }, { replace: true }), [setParams]);
  const setType = useCallback((type: ServiceType | undefined) => setParams({ type }), [setParams]);
  const setSort = useCallback((sort: ServiceSort) => setParams({ sort }), [setParams]);
  // A real link (not a click handler), so the dialog can open in a new tab and be shared.
  const location = useLocation();
  const serviceHref = useCallback(
    (service: string) => {
      const next = new URLSearchParams(location.search);
      next.set('service', service);
      return `?${next}`;
    },
    [location.search],
  );
  const closeService = useCallback(
    () => setParams({ service: undefined, book: undefined }, { replace: true }),
    [setParams],
  );
  // Opening the booking step adds a history entry, so the browser's Back returns to the details.
  const openBooking = useCallback(() => setParams({ book: '1' }), [setParams]);
  const closeBooking = useCallback(
    () => setParams({ book: undefined }, { replace: true }),
    [setParams],
  );

  const hasFilters = Boolean(params.q || activeCategoryId || params.type);
  /** Clears search, category and type; keeps the sort order the user picked. */
  const clearFilters = useCallback(
    () => setParams({ q: '', categoryId: undefined, category: undefined, type: undefined }),
    [setParams],
  );

  return {
    params,
    query,
    categories,
    activeCategoryId,
    isResolvingCategory,
    hasFilters,
    setCategory,
    setSearch,
    setType,
    setSort,
    serviceHref,
    closeService,
    openBooking,
    closeBooking,
    clearFilters,
  };
}
