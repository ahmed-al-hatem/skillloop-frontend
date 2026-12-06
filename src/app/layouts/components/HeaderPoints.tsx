import { Link } from 'react-router';
import { POINTS_TARGET_ATTR, useShownPoints, useWallet } from '@/features/wallet';
import pointsIconUrl from '@/shared/assets/brand/points.svg';
import { PointsAmount } from '@/shared/components/ui/PointsAmount';
import { Skeleton } from '@/shared/components/ui/Skeleton';
import { ROUTES } from '@/shared/constants/routes';
import { cn } from '@/shared/lib/cn';

export type HeaderPointsProps = {
  onNavigate?: () => void;
  /** Extra classes of the balance, e.g. the header's chip. */
  className?: string;
};

/**
 * The logged-in member's available points (`GET /wallet`), linking to the wallet.
 * Render it only when someone is logged in. Never shows a made-up number: a skeleton while
 * loading, and "—" if the balance couldn't be loaded.
 */
export function HeaderPoints({ onNavigate, className }: HeaderPointsProps) {
  const { data: wallet, isPending, isError } = useWallet();
  // While gift coins fly in, the balance counts up from the old number (`celebratePoints`).
  const shown = useShownPoints(wallet?.pointsAvailable ?? 0);

  if (isPending) {
    return (
      <span className={cn('inline-flex items-center gap-1.5', className)} aria-busy="true">
        <span className="sr-only">جارٍ تحميل رصيدك</span>
        <Skeleton className="size-6 rounded-full" />
        <Skeleton className="h-5 w-8" />
      </span>
    );
  }

  if (isError) {
    return (
      <Link
        to={ROUTES.wallet}
        onClick={onNavigate}
        title="تعذّر تحميل الرصيد"
        aria-label="تعذّر تحميل رصيدك — افتح المحفظة"
        className={cn(
          'inline-flex items-center gap-1.5 rounded-md text-lg font-bold',
          className,
          'text-muted-foreground',
        )}
      >
        <img src={pointsIconUrl} width={24} height={24} alt="" className="size-6 opacity-60" />
        <span aria-hidden="true">—</span>
      </Link>
    );
  }

  return (
    <Link
      to={ROUTES.wallet}
      onClick={onNavigate}
      aria-label={`رصيدك ${wallet.pointsAvailable} نقطة`}
      {...{ [POINTS_TARGET_ATTR]: '' }}
      className={cn('rounded-md text-lg font-bold', className)}
    >
      <PointsAmount value={shown} size="md" />
    </Link>
  );
}
