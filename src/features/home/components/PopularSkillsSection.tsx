import { useCategories } from '@/features/categories';
import { EmptyState } from '@/shared/components/EmptyState';
import { ErrorState } from '@/shared/components/ErrorState';
import { Skeleton } from '@/shared/components/ui/Skeleton';
import { CategoryCard } from './CategoryCard';

const SHOWN = 4;

/** "المهارات الأكثر طلباً": the first active categories (`GET /categories`, without 'Other'). */
export function PopularSkillsSection() {
  const { data, isPending, isError, error, refetch, isRefetching } = useCategories();
  const categories = (data ?? []).filter((c) => !c.isOther).slice(0, SHOWN);

  return (
    <section aria-labelledby="popular-skills-title" className="flex flex-col gap-8">
      <div className="bg-band">
        <div className="mx-auto max-w-[1312px] px-4 py-6 text-center sm:px-6 md:py-8 lg:px-4">
          <h2
            id="popular-skills-title"
            className="text-2xl font-bold tracking-tight text-foreground md:text-4xl md:leading-[50px]"
          >
            المهارات الأكثر طلباً
          </h2>
        </div>
      </div>

      <div
        className="mx-auto w-full max-w-[1312px] px-4 sm:px-6 lg:px-10 2xl:px-0"
        aria-busy={isPending}
      >
        {isPending ? (
          <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {Array.from({ length: SHOWN }, (_, i) => (
              <li key={i}>
                <Skeleton className="h-[164px] rounded-[23px]" />
              </li>
            ))}
          </ul>
        ) : isError ? (
          <ErrorState error={error} onRetry={() => void refetch()} isRetrying={isRefetching} />
        ) : categories.length === 0 ? (
          <EmptyState title="لا توجد تصنيفات بعد" description="ستظهر المهارات هنا قريباً." />
        ) : (
          // Phones and tablets: 2 per row. Laptops: 4 equal columns. Wide screens (like Figma):
          // each card as wide as its name (min 210px), centered in one row.
          <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 xl:flex xl:justify-center">
            {categories.map((category) => (
              <li key={category.id} className="xl:min-h-[164px] xl:min-w-[210px]">
                <CategoryCard category={category} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
