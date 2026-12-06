import type { Review } from '@/features/reviews';
import { Avatar } from '@/shared/components/ui/Avatar';
import sparkleUrl from '../assets/review-sparkle.svg';

export type ReviewCardProps = {
  review: Review;
  /** Title of the reviewed service (the review only carries its id). */
  serviceTitle: string;
};

const MAX_STARS = 5;

export function ReviewCard({ review, serviceTitle }: ReviewCardProps) {
  return (
    <figure className="relative flex h-full flex-col gap-4 rounded-[21px] bg-surface px-4 py-7 text-foreground xl:px-[35px]">
      {/* Figma: centered on the card's top-right corner (RTL start). Figma's -79.65° is clockwise. */}
      <img
        src={sparkleUrl}
        width={22}
        height={22}
        alt=""
        aria-hidden="true"
        className="absolute start-[-10px] top-[-23px] size-[21.633px] rotate-[79.65deg]"
      />
      <figcaption className="flex items-center gap-2">
        <Avatar
          name={review.reviewer.fullName}
          src={review.reviewer.photoUrl}
          tone="solid"
          decorative
          className="size-[22px] text-[11px]"
        />
        <span className="leading-6">{review.reviewer.fullName}</span>
      </figcaption>
      <p role="img" aria-label={`التقييم ${review.rating} من ${MAX_STARS}`}>
        <span aria-hidden="true" className="text-rating">
          {'★'.repeat(review.rating)}
        </span>
        <span aria-hidden="true" className="text-border">
          {'★'.repeat(MAX_STARS - review.rating)}
        </span>
      </p>
      <blockquote className="flex-1 leading-6">
        <p>{review.comment}</p>
      </blockquote>
      <p className="text-base leading-6">{serviceTitle}</p>
    </figure>
  );
}
