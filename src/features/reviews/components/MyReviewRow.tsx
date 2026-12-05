import type { ReactNode } from 'react';
import { Avatar } from '@/shared/components/ui/Avatar';
import { RelativeTime } from '@/shared/components/ui/RelativeTime';
import { cn } from '@/shared/lib/cn';
import type { Review } from '../schemas/review.schema';

const STAR = 'M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z';
const STARS = [1, 2, 3, 4, 5];

export type MyReviewRowProps = {
  review: Review;
  /** The reviewed service, under the comment (a chip with its category and title). */
  service?: ReactNode;
};

/**
 * One review I received, as a row of «التقييمات» (design `ProfileTabsV3`): avatar, name and
 * stars, the comment (or «لم يكتب تعليقاً.»), the service it was about, and the time at the end.
 */
export function MyReviewRow({ review, service }: MyReviewRowProps) {
  const { reviewer, rating, comment } = review;

  return (
    <article className="flex flex-wrap gap-3.5 px-1 py-4.5 sm:flex-nowrap">
      <Avatar
        name={reviewer.fullName}
        src={reviewer.photoUrl}
        decorative
        className="size-12 text-[17px] font-extrabold text-primary"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2.5">
          <span dir="auto" className="text-[15.5px] font-bold">
            {reviewer.fullName}
          </span>
          <span
            role="img"
            aria-label={`${rating} من 5 نجوم`}
            dir="ltr"
            className="inline-flex gap-0.5"
          >
            {STARS.map((n) => (
              <svg
                key={n}
                viewBox="0 0 24 24"
                aria-hidden="true"
                strokeLinejoin="round"
                className={cn(
                  'size-3.75 stroke-[1.4]',
                  n <= rating ? 'fill-rating stroke-rating' : 'fill-border stroke-border',
                )}
              >
                <path d={STAR} />
              </svg>
            ))}
          </span>
        </div>
        {comment ? (
          <p dir="auto" className="text-start text-[14.5px] leading-[1.8]">
            {comment}
          </p>
        ) : (
          <p className="text-[13.5px] text-muted-foreground italic">لم يكتب تعليقاً.</p>
        )}
        {service}
      </div>
      <span className="order-first w-full text-[12.5px] whitespace-nowrap text-muted-foreground sm:order-none sm:w-auto sm:flex-none">
        <RelativeTime value={review.createdAt} />
      </span>
    </article>
  );
}
