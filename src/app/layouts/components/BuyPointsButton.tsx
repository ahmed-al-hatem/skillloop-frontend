import { Link } from 'react-router';
import { useBuyPointsHref } from '@/features/wallet';
import { cn } from '@/shared/lib/cn';

export type BuyPointsButtonProps = {
  onNavigate?: () => void;
  /** Colors of the circle. */
  className?: string;
};

/** The «+» next to the balance: opens the buy-points dialog (`useBuyPointsHref`). */
export function BuyPointsButton({ onNavigate, className }: BuyPointsButtonProps) {
  const buyHref = useBuyPointsHref();

  return (
    <Link
      to={buyHref}
      onClick={onNavigate}
      aria-label="شراء نقاط"
      title="شراء نقاط"
      className={cn(
        'inline-flex size-9 shrink-0 items-center justify-center rounded-full transition-colors duration-micro focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
        className,
      )}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinecap="round"
        className="size-5"
      >
        <path d="M12 5v14M5 12h14" />
      </svg>
    </Link>
  );
}
