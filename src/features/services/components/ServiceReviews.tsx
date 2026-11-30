import { useServiceReviews } from '@/features/reviews';
import { Avatar } from '@/shared/components/ui/Avatar';
import { Button } from '@/shared/components/ui/Button';
import { RelativeTime } from '@/shared/components/ui/RelativeTime';
import { Skeleton } from '@/shared/components/ui/Skeleton';
import { reviewsCount } from '../lib/serviceLabels';
import { StarRow } from './StarRow';

const PAGE_SIZE = 3;

export type ServiceReviewsProps = {
  serviceId: string;
  ratingCount: number;
};

/** Receivers' reviews of the service (`GET /services/{id}/reviews`), 3 at a time. */
export function ServiceReviews({ serviceId, ratingCount }: ServiceReviewsProps) {
  const { data, isPending, isError, refetch, hasNextPage, fetchNextPage, isFetchingNextPage } =
    useServiceReviews(serviceId, PAGE_SIZE);
  const reviews = data?.pages.flatMap((page) => page.data) ?? [];

  return (
    <section aria-labelledby="service-reviews-title" className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-2">
        <h3 id="service-reviews-title" className="text-base font-bold">
          آراء المستفيدين
        </h3>
        {ratingCount > 0 && (
          <span className="text-sm text-muted-foreground">{reviewsCount(ratingCount)}</span>
        )}
      </div>

      {isPending ? (
        <div className="flex flex-col gap-2" aria-busy="true">
          {[0, 1].map((i) => (
            <Skeleton key={i} className="h-20 rounded-2xl" />
          ))}
        </div>
      ) : isError ? (
        <p className="text-sm text-muted-foreground">
          تعذّر تحميل التقييمات.{' '}
          <button
            type="button"
            onClick={() => void refetch()}
            className="font-semibold text-primary hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            إعادة المحاولة
          </button>
        </p>
      ) : reviews.length === 0 ? (
        <p className="rounded-2xl bg-band/60 p-4 text-center text-sm text-muted-foreground">
          لا توجد تقييمات بعد. كن أول من يجرّب هذه الخدمة ويقيّمها.
        </p>
      ) : (
        <>
          <ul className="flex flex-col gap-2">
            {reviews.map((review) => (
              <li key={review.id} className="flex flex-col gap-2 rounded-2xl bg-band/60 p-3">
                <div className="flex items-center gap-2">
                  <Avatar
                    name={review.reviewer.fullName}
                    src={review.reviewer.photoUrl}
                    size="sm"
                    decorative
                  />
                  <span className="min-w-0 flex-1 truncate text-sm font-semibold">
                    {review.reviewer.fullName}
                  </span>
                  <StarRow rating={review.rating} />
                </div>
                {review.comment && (
                  <p className="text-sm leading-6 text-foreground/85">{review.comment}</p>
                )}
                <RelativeTime
                  value={review.createdAt}
                  className="self-start text-xs text-muted-foreground"
                />
              </li>
            ))}
          </ul>
          {hasNextPage && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => void fetchNextPage()}
              isLoading={isFetchingNextPage}
              className="self-center rounded-lg font-semibold text-primary"
            >
              عرض تقييمات أخرى
            </Button>
          )}
        </>
      )}
    </section>
  );
}
