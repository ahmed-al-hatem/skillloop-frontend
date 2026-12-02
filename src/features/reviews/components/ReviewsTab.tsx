import { EmptyState } from '@/shared/components/EmptyState';
import { ErrorState } from '@/shared/components/ErrorState';
import { Button } from '@/shared/components/ui/Button';
import { USER_REVIEWS_PAGE_SIZE, useUserReviews } from '../api/reviews.queries';
import { RatingSummary } from './RatingSummary';
import { ReviewItem } from './ReviewItem';
import { ReviewListSkeleton } from './ReviewListSkeleton';

const starIcon = (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.9}
    strokeLinecap="round"
    strokeLinejoin="round"
    className="size-6.5"
  >
    <path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z" />
  </svg>
);

export type ReviewsTabProps = {
  userId: string;
  /** From `Me`, computed by the backend. */
  ratingAvg: number;
  ratingCount: number;
};

/** «التقييمات» tab of `/me`: my overall rating and the reviews I received, newest first, 5 at a time. */
export function ReviewsTab({ userId, ratingAvg, ratingCount }: ReviewsTabProps) {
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
    isFetchNextPageError,
  } = useUserReviews(userId);
  const reviews = data?.pages.flatMap((page) => page.data) ?? [];

  function renderList() {
    if (isPending) return <ReviewListSkeleton />;
    if (isError && !data) {
      return <ErrorState error={error} onRetry={() => void refetch()} isRetrying={isRefetching} />;
    }
    if (reviews.length === 0) {
      return (
        <EmptyState
          icon={starIcon}
          title="لم تصلك تقييمات من العملاء بعد"
          description="بعد إتمام أي حجز على خدماتك، يستطيع العميل تقييمك مرة واحدة خلال 14 يوماً."
          className="border-none"
        />
      );
    }
    return (
      <>
        <ul aria-label="تقييمات العملاء لي" className="grid gap-3 md:grid-cols-2">
          {reviews.map((review) => (
            <li key={review.id} className="rounded-[14px] border border-border bg-muted/60 p-4">
              <ReviewItem review={review} noCommentText="لم يكتب تعليقاً." />
            </li>
          ))}
        </ul>
        {isFetchNextPageError ? (
          <ErrorState
            error={error}
            onRetry={() => void fetchNextPage()}
            isRetrying={isFetchingNextPage}
          />
        ) : hasNextPage ? (
          <Button
            variant="outline"
            onClick={() => void fetchNextPage()}
            isLoading={isFetchingNextPage}
            className="self-center"
          >
            حمّل المزيد
          </Button>
        ) : (
          reviews.length > USER_REVIEWS_PAGE_SIZE && (
            <p className="self-center text-[12.5px] text-muted-foreground">عرضنا كل التقييمات.</p>
          )
        )}
      </>
    );
  }

  return (
    <section
      aria-labelledby="my-reviews"
      className="flex flex-col gap-4.5 rounded-[14px] border border-border bg-surface-raised px-5 py-5 sm:px-5.5"
    >
      <h2 id="my-reviews" className="text-lg font-bold">
        التقييمات
      </h2>
      {ratingCount > 0 && <RatingSummary ratingAvg={ratingAvg} ratingCount={ratingCount} />}
      <div className="flex flex-wrap items-baseline justify-between gap-2.5">
        <h3 className="text-base font-bold">تقييمات العملاء لي</h3>
        <span className="text-[12.5px] text-muted-foreground">
          الأحدث أولاً · تظهر أيضاً في ملفك العام
        </span>
      </div>
      {renderList()}
    </section>
  );
}
