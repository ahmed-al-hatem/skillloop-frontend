import { Avatar } from '@/shared/components/ui/Avatar';
import { RelativeTime } from '@/shared/components/ui/RelativeTime';
import { cn } from '@/shared/lib/cn';
import type { BookingRole, Review } from '../schemas/review.schema';

const STARS = [1, 2, 3, 4, 5];

/** The reviewer's side of the booking, seen from the reviewed member. */
const REVIEWER_ROLE_LABELS: Record<BookingRole, string> = {
  RECEIVER: 'حجز خدمة منه',
  PROVIDER: 'قدّم له خدمة',
};

export type ReviewItemProps = {
  review: Review;
  /** Shown in place of the comment when the reviewer left none (e.g. «لم يكتب تعليقاً.»). */
  noCommentText?: string;
  className?: string;
};

/**
 * One review a member received (design «عنصر التقييم»): avatar, name, stars, the reviewer's role
 * and time, then the comment when there is one. Wrap it in a list item when listing reviews.
 */
export function ReviewItem({ review, noCommentText, className }: ReviewItemProps) {
  const { reviewer, rating, comment } = review;

  return (
    <article className={cn('flex gap-3', className)}>
      <Avatar name={reviewer.fullName} src={reviewer.photoUrl} className="size-10" decorative />
      <div className="flex min-w-0 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
          <span dir="auto" className="text-sm font-bold">
            {reviewer.fullName}
          </span>
          <span
            role="img"
            aria-label={`${rating} من 5 نجوم`}
            dir="ltr"
            className="inline-flex gap-px"
          >
            {STARS.map((n) => (
              <svg
                key={n}
                viewBox="0 0 24 24"
                aria-hidden="true"
                className={cn('size-3.5', n <= rating ? 'fill-rating' : 'fill-border')}
              >
                <path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z" />
              </svg>
            ))}
          </span>
          <span className="text-xs text-muted-foreground">
            · {REVIEWER_ROLE_LABELS[review.reviewerRole]} ·{' '}
            <RelativeTime value={review.createdAt} />
          </span>
        </div>
        {comment ? (
          <p dir="auto" className="text-start text-sm leading-[1.8] text-foreground/85">
            {comment}
          </p>
        ) : (
          noCommentText && (
            <p className="text-[13px] text-muted-foreground italic">{noCommentText}</p>
          )
        )}
      </div>
    </article>
  );
}
