import { EmptyState } from '@/shared/components/EmptyState';

export type ServiceResultsEmptyProps = {
  hasFilters: boolean;
  query: string;
  categoryName: string | undefined;
  onClearFilters: () => void;
};

/** The right empty message: nothing at all, nothing for the search, or for search + category. */
export function ServiceResultsEmpty({
  hasFilters,
  query,
  categoryName,
  onClearFilters,
}: ServiceResultsEmptyProps) {
  if (!hasFilters) {
    return (
      <EmptyState
        title="لا توجد خدمات بعد"
        description="ستظهر هنا الخدمات التي يقدّمها أعضاء SkillLoop."
      />
    );
  }

  const where = categoryName ? ` في «${categoryName}»` : '';
  return (
    <EmptyState
      variant="filtered"
      title={query ? `لا توجد نتائج لـ «${query}»${where}` : `لا توجد خدمات${where} بعد`}
      description="جرّب كلمات أخرى أو تصنيفاً مختلفاً، أو امسح الفلاتر لعرض كل الخدمات."
      onClearFilters={onClearFilters}
    />
  );
}
