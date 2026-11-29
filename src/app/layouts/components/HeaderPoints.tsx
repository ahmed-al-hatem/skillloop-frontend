import { Link } from 'react-router';
import { useWallet } from '@/features/wallet';
import pointsIconUrl from '@/shared/assets/brand/points.svg';
import { PointsAmount } from '@/shared/components/ui/PointsAmount';
import { Skeleton } from '@/shared/components/ui/Skeleton';
import { ROUTES } from '@/shared/constants/routes';

export type HeaderPointsProps = {
  onNavigate?: () => void;
};

/**
 * The logged-in member's available points (`GET /wallet`), linking to the wallet.
 * Render it only when someone is logged in. Never shows a made-up number: a skeleton while
 * loading, and "—" if the balance couldn't be loaded.
 */
export function HeaderPoints({ onNavigate }: HeaderPointsProps) {
  const { data: wallet, isPending, isError } = useWallet();

  if (isPending) {
    return (
      <span className="inline-flex items-center gap-1.5" aria-busy="true">
        <span className="sr-only">جارٍ تحميل رصيدك</span>
        <Skeleton className="h-5 w-8" />
        <Skeleton className="size-6 rounded-full" />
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
        className="inline-flex items-center gap-1.5 rounded-md text-lg font-bold text-muted-foreground"
      >
        <span aria-hidden="true">—</span>
        <img src={pointsIconUrl} alt="" className="size-6 opacity-60" />
      </Link>
    );
  }

  return (
    <Link
      to={ROUTES.wallet}
      onClick={onNavigate}
      aria-label={`رصيدك ${wallet.pointsAvailable} نقطة`}
      className="rounded-md text-lg font-bold"
    >
      <PointsAmount value={wallet.pointsAvailable} size="md" />
    </Link>
  );
}
