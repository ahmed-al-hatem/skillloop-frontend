import { Link } from 'react-router';
import { useCategories } from '@/features/categories';
import { EmptyState } from '@/shared/components/EmptyState';
import { ErrorState } from '@/shared/components/ErrorState';
import { Skeleton } from '@/shared/components/ui/Skeleton';
import { ROUTES } from '@/shared/constants/routes';
import arrowLeftUrl from '../assets/arrow-left.svg';
import { CategoryCard } from './CategoryCard';

const SHOWN = 5;

/** "المهارات الأكثر طلباً": the first active categories (`GET /categories`, without 'Other'). */
export function PopularSkillsSection() {
  const { data, isPending, isError, error, refetch, isRefetching } = useCategories();
  const categories = (data ?? []).filter((c) => !c.isOther).slice(0, SHOWN);

  return (
    <section aria-labelledby="popular-skills-title" className="flex flex-col gap-8">
      <div className="bg-band">
        <div className="mx-auto flex max-w-[1312px] flex-wrap items-center justify-between gap-4 px-4 py-6 sm:px-6 md:grid md:grid-cols-[1fr_auto_1fr] md:py-8 lg:px-4">
          <h2
            id="popular-skills-title"
            className="text-2xl font-bold tracking-tight text-foreground md:col-start-2 md:text-4xl md:leading-[50px]"
          >
            المهارات الأكثر طلباً
          </h2>
          <Link
            to={ROUTES.skills}
            className="inline-flex h-12 items-center justify-center gap-2 justify-self-end rounded-xl bg-primary px-4 text-lg font-bold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            عرض الكل
            <img src={arrowLeftUrl} alt="" aria-hidden="true" className="size-4 ltr:rotate-180" />
          </Link>
        </div>
      </div>

      <div className="mx-auto w-full max-w-[1312px] px-4 sm:px-6 lg:px-0" aria-busy={isPending}>
        {isPending ? (
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {Array.from({ length: SHOWN }, (_, i) => (
              <li key={i}>
                <Skeleton className="h-[156px] rounded-3xl" />
              </li>
            ))}
          </ul>
        ) : isError ? (
          <ErrorState error={error} onRetry={() => void refetch()} isRetrying={isRefetching} />
        ) : categories.length === 0 ? (
          <EmptyState title="لا توجد تصنيفات بعد" description="ستظهر المهارات هنا قريباً." />
        ) : (
          // Wide screens: each card is as wide as its name (like Figma); smaller screens: a grid.
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:flex lg:justify-center">
            {categories.map((category) => (
              <li key={category.id} className="lg:min-w-[210px] lg:flex-auto">
                <CategoryCard category={category} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
