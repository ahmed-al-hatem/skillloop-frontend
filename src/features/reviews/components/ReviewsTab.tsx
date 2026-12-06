import type { ReactNode } from 'react';
import { ErrorState } from '@/shared/components/ErrorState';
import { Button } from '@/shared/components/ui/Button';
import { USER_REVIEWS_PAGE_SIZE, useUserReviews } from '../api/reviews.queries';
import { MyReviewRow } from './MyReviewRow';
import { RatingSummary } from './RatingSummary';
import { ReviewListSkeleton } from './ReviewListSkeleton';

const STAR = 'M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z';

export type ReviewsTabProps = {
  userId: string;
  /** From `Me`, computed by the backend. */
  ratingAvg: number;
  ratingCount: number;
  /** The reviewed service of a row (its category and title). Given by the page, which knows services. */
  renderService?: (serviceId: string) => ReactNode;
};

/**
 * «التقييمات» tab of `/me` (design `ProfileTabsV3`): a band with my overall rating, then the
 * reviews I received, newest first, 5 at a time.
 */
export function ReviewsTab({ userId, ratingAvg, ratingCount, renderService }: ReviewsTabProps) {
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
      return (
        <div className="py-4.5">
          <ErrorState error={error} onRetry={() => void refetch()} isRetrying={isRefetching} />
        </div>
      );
    }
    if (reviews.length === 0) {
      return (
        <div className="flex flex-col items-center gap-2.5 px-4 py-11.5 text-center">
          <span className="flex size-16 items-center justify-center rounded-[20px] bg-accent">
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              strokeLinejoin="round"
              className="size-7.5 fill-primary stroke-primary stroke-[1.4]"
            >
              <path d={STAR} />
            </svg>
          </span>
          <h3 className="text-[17px] font-bold">لم تصلك تقييمات بعد</h3>
          <p className="max-w-95 text-sm leading-[1.7] text-muted-foreground">
            بعد إتمام أي حجز، يستطيع الطرف الآخر تقييمك مرة واحدة خلال يومين من إتمامه.
          </p>
        </div>
      );
    }
    return (
      <>
        <ul className="divide-y divide-border-subtle">
          {reviews.map((review) => (
            <li key={review.id}>
              <MyReviewRow review={review} service={renderService?.(review.serviceId)} />
            </li>
          ))}
        </ul>
        {isFetchNextPageError ? (
          <ErrorState
            error={error}
            onRetry={() => void fetchNextPage()}
            isRetrying={isFetchingNextPage}
            className="mt-4"
          />
        ) : hasNextPage ? (
          <Button
            variant="outline"
            onClick={() => void fetchNextPage()}
            isLoading={isFetchingNextPage}
            className="mt-4.5 self-center"
          >
            {isFetchingNextPage ? 'جارٍ التحميل…' : 'حمّل المزيد'}
          </Button>
        ) : (
          reviews.length > USER_REVIEWS_PAGE_SIZE && (
            <p className="mt-4 self-center text-[13px] text-muted-foreground">
              عرضنا كل التقييمات.
            </p>
          )
        )}
      </>
    );
  }

  return (
    <div className="flex flex-col gap-5.5">
      <div className="flex flex-wrap items-center justify-between gap-6 rounded-3xl bg-accent px-5 py-5 sm:px-7 sm:py-6.5">
        <div className="flex flex-col gap-1.5">
          <h2 className="text-[22px] font-extrabold sm:text-[28px]">التقييمات</h2>
          <p className="text-sm text-muted-foreground">
            ما كتبه الأعضاء بعد تعاملهم معك · الأحدث أولاً · تظهر أيضاً في ملفك العام
          </p>
        </div>
        {ratingCount > 0 && <RatingSummary ratingAvg={ratingAvg} ratingCount={ratingCount} />}
      </div>

      <section
        aria-label="قائمة التقييمات"
        className="flex flex-col rounded-[20px] border border-border-subtle bg-surface-raised px-4 pt-2.5 pb-5.5 shadow-service sm:px-6.5"
      >
        {renderList()}
      </section>
    </div>
  );
}
