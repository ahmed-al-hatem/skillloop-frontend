import { cn } from '@/shared/lib/cn';
import starUrl from '../assets/star.svg';

const STARS = [1, 2, 3, 4, 5];

export type StarRowProps = {
  /** 1–5, as the API sends a review's `rating`. */
  rating: number;
  className?: string;
};

/** Five stars, the first `rating` ones filled (Figma star icon). */
export function StarRow({ rating, className }: StarRowProps) {
  return (
    <span
      role="img"
      aria-label={`${rating} من 5`}
      className={cn('inline-flex items-center gap-0.5', className)}
    >
      {STARS.map((n) => (
        <img
          key={n}
          src={starUrl}
          width={14}
          height={14}
          alt=""
          aria-hidden="true"
          className={cn('size-3.5', n > rating && 'opacity-25 grayscale')}
        />
      ))}
    </span>
  );
}
