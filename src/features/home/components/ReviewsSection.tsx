import decorEndUrl from '../assets/review-decor-end.svg';
import decorStartUrl from '../assets/review-decor-start.svg';
import { EmptyState } from '@/shared/components/EmptyState';
import { ErrorState } from '@/shared/components/ErrorState';
import { Skeleton } from '@/shared/components/ui/Skeleton';
import { useHomeReviews } from '../hooks/useHomeReviews';
import { FEATURED_COUNT } from '../lib/featured';
import { ReviewCard } from './ReviewCard';
import { SectionHeading } from './SectionHeading';

/** "تقييمات من ال Loop": real member reviews from the API (see `useHomeReviews`). */
export function ReviewsSection() {
  const { reviews, isPending, isError, error, refetch, isRefetching } = useHomeReviews();

  return (
    <section aria-labelledby="reviews-title" className="relative bg-band px-4 py-8 sm:px-6">
      {/* Decorative arrows; physical positions from Figma, desktop only. */}
      <div
        dir="ltr"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden xl:block"
      >
        <div className="absolute start-[-86px] top-[236px] flex h-[210px] w-[200px] items-center justify-center">
          <img
            src={decorStartUrl}
            alt=""
            className="h-[96px] w-[195px] max-w-none rotate-[-49.02deg]"
          />
        </div>
        <div className="absolute end-[-108px] top-[263px] flex h-[240px] w-[231px] items-center justify-center">
          <img
            src={decorEndUrl}
            alt=""
            className="h-[110px] w-[224px] max-w-none rotate-[131.54deg]"
          />
        </div>
      </div>

      <SectionHeading
        id="reviews-title"
        title="تقييمات من ال Loop"
        subtitle="اكتشف آراء العملاء حول تجربتهم في استخدام مهاراتنا."
        className="pb-[18px]"
      />
      <div className="relative mx-auto mt-4 max-w-[1194px]" aria-busy={isPending}>
        {isPending ? (
          <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: FEATURED_COUNT }, (_, i) => (
              <li key={i} className={i === FEATURED_COUNT - 1 ? 'hidden lg:block' : undefined}>
                <Skeleton className="h-[300px] rounded-[21px]" />
              </li>
            ))}
          </ul>
        ) : isError ? (
          <ErrorState
            error={error}
            onRetry={refetch}
            isRetrying={isRefetching}
            className="rounded-[21px] bg-surface"
          />
        ) : reviews.length === 0 ? (
          <EmptyState
            title="لا توجد تقييمات بعد"
            description="ستظهر هنا آراء الأعضاء بعد أول تبادلاتهم."
            className="bg-surface"
          />
        ) : (
          <ul className="flex flex-wrap justify-center gap-6">
            {reviews.map(({ review, serviceTitle }) => (
              <li
                key={review.id}
                className="w-full md:w-[calc(50%-12px)] lg:w-[calc((100%-48px)/3)]"
              >
                <ReviewCard review={review} serviceTitle={serviceTitle} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
