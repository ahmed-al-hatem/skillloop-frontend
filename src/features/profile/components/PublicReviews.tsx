import { ReviewItem, useUserReviews } from '@/features/reviews';
import { ErrorState } from '@/shared/components/ErrorState';
import { Button } from '@/shared/components/ui/Button';
import { Skeleton } from '@/shared/components/ui/Skeleton';

export type PublicReviewsProps = {
  userId: string;
  ratingCount: number;
};

/** «التقييمات» on the public profile (`GET /users/{id}/reviews`), 5 at a time. */
export function PublicReviews({ userId, ratingCount }: PublicReviewsProps) {
  const {
    data,
    isPending,
    isError,
    error,
    refetch,
    isRefetching,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useUserReviews(userId);
  const reviews = data?.pages.flatMap((page) => page.data) ?? [];

  return (
    <section
      aria-labelledby="public-reviews"
      className="flex flex-col gap-4 rounded-[14px] border border-border bg-surface-raised p-5"
    >
      <div className="flex items-baseline justify-between gap-2">
        <h2 id="public-reviews" className="text-lg font-bold">
          التقييمات
        </h2>
        {ratingCount > 0 && (
          <span className="text-sm text-muted-foreground">
            <bdi className="font-latin">{ratingCount}</bdi> تقييماً
          </span>
        )}
      </div>

      {isPending ? (
        <div aria-busy="true" className="flex flex-col gap-4">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-16 rounded-xl" />
          ))}
        </div>
      ) : isError ? (
        <ErrorState error={error} onRetry={() => void refetch()} isRetrying={isRefetching} />
      ) : reviews.length === 0 ? (
        <p className="text-sm text-muted-foreground">لا تقييمات بعد. تظهر هنا بعد أول حجز مكتمل.</p>
      ) : (
        <>
          <ul className="flex flex-col gap-5">
            {reviews.map((review) => (
              <li key={review.id}>
                <ReviewItem review={review} />
              </li>
            ))}
          </ul>
          {hasNextPage && (
            <Button
              variant="outline"
              onClick={() => void fetchNextPage()}
              isLoading={isFetchingNextPage}
              className="self-center"
            >
              عرض المزيد من التقييمات
            </Button>
          )}
        </>
      )}
    </section>
  );
}
