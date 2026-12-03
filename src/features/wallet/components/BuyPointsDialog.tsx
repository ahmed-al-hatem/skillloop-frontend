import { useCurrentUser } from '@/features/auth';
import { ErrorState } from '@/shared/components/ErrorState';
import { Dialog } from '@/shared/components/ui/Dialog';
import { PointsAmount } from '@/shared/components/ui/PointsAmount';
import { Skeleton } from '@/shared/components/ui/Skeleton';
import { ROUTES } from '@/shared/constants/routes';
import { cn } from '@/shared/lib/cn';
import { usePointPackages } from '../api/payments.queries';
import { useWallet } from '../api/wallet.queries';
import { safeReturnTo } from '../lib/buyErrors';
import { isPopularPackage, REFERENCE_PRICE_CENTS_PER_POINT } from '../lib/packageDisplay';
import type { PointPackage } from '../schemas/payment.schema';
import { AccountIncompleteNotice } from './AccountIncompleteNotice';
import { PackageCard, type PackageBadge } from './PackageCard';

// Three columns (first card at the start side), one column under 760px.
const GRID = 'grid grid-cols-1 gap-6 min-[760px]:grid-cols-3 min-[760px]:gap-[18px]';

export type BuyPointsDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** From `INSUFFICIENT_POINTS.details.pointsNeeded`: shows «ينقصك X نقطة» and the smallest package that covers it. */
  pointsNeeded?: number;
  /** A package to highlight, e.g. the one of a failed payment («حاول مرة أخرى»). */
  packageId?: string;
  /** Path on our site to come back to after paying (sent as `returnTo`). */
  returnTo?: string;
};

/**
 * «اشحن نقاطك»: packages from `GET /point-packages`. Choosing one opens the checkout page
 * (`/checkout?package=<id>`), where the member picks how to pay and accepts the terms. Points are
 * added only once the payment is confirmed (result page `/me/payments/:id`).
 */
export function BuyPointsDialog({
  open,
  onOpenChange,
  pointsNeeded,
  packageId,
  returnTo,
}: BuyPointsDialogProps) {
  const { data: user } = useCurrentUser();
  const wallet = useWallet({ enabled: open });
  const packages = usePointPackages({ enabled: open });

  const needEmail = user?.emailVerified === false;
  const needPhone = user !== undefined && !user.phone;
  const blocked = needEmail || needPhone;

  const sorted = [...(packages.data ?? [])].sort((a, b) => a.sortOrder - b.sortOrder);
  // Comparison only, no arithmetic: the smallest package whose points cover what's missing.
  const cover = pointsNeeded
    ? [...sorted].sort((a, b) => a.points - b.points).find((p) => p.points >= pointsNeeded)
    : undefined;

  const close = () => onOpenChange(false);

  // One card is highlighted: the one that covers the shortage, else the previous package of a
  // failed payment, else the popular one («الأكثر طلباً»).
  function badgeFor(pkg: PointPackage): PackageBadge | undefined {
    if (cover) return cover.id === pkg.id ? { label: 'تكفي حجزك', tone: 'info' } : undefined;
    if (packageId && sorted.some((p) => p.id === packageId))
      return packageId === pkg.id ? { label: 'باقتك السابقة', tone: 'info' } : undefined;
    return isPopularPackage(pkg) ? { label: 'الأكثر طلباً', tone: 'popular' } : undefined;
  }

  function renderPackages() {
    if (packages.isPending)
      return (
        <div aria-busy="true" aria-label="جارٍ تحميل الباقات" className={GRID}>
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-[400px] rounded-[18px]" />
          ))}
        </div>
      );
    if (packages.isError)
      return (
        <ErrorState
          title="تعذّر تحميل الباقات"
          error={packages.error}
          onRetry={() => void packages.refetch()}
          isRetrying={packages.isRefetching}
        />
      );
    if (sorted.length === 0)
      return (
        <p className="py-6 text-center text-sm text-muted-foreground">
          لا توجد باقات متاحة للشراء الآن. حاول لاحقاً.
        </p>
      );
    return (
      <div role="list" aria-label="الباقات" className={cn(GRID, 'pt-3')}>
        {sorted.map((pkg) => (
          <PackageCard
            key={pkg.id}
            pkg={pkg}
            badge={badgeFor(pkg)}
            to={ROUTES.checkoutPackage(pkg.id, safeReturnTo(returnTo))}
            onNavigate={close}
            disabled={blocked}
            pointsAvailable={wallet.data?.pointsAvailable}
            balanceUnavailable={wallet.isError}
          />
        ))}
      </div>
    );
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="اشحن نقاطك واختر باقتك"
      className="relative max-w-[1000px] gap-5 rounded-[24px] p-5 pt-16 min-[760px]:p-9 [&_h2]:flex-1 [&_h2]:text-center [&_h2]:text-2xl [&_h2]:font-extrabold min-[760px]:[&_h2]:text-[30px] [&>p]:text-center"
      description={
        <span className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2 text-sm">
          <b>رصيدك الحالي</b>
          {wallet.data ? (
            <PointsAmount value={wallet.data.pointsAvailable} className="font-bold" />
          ) : (
            <Skeleton className="inline-block h-4 w-10" />
          )}
        </span>
      }
    >
      <button
        type="button"
        onClick={close}
        aria-label="إغلاق"
        className="absolute end-4 top-4 flex size-10 items-center justify-center rounded-xl bg-accent/60 text-foreground hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="size-5 fill-none stroke-current stroke-2"
        >
          <path d="M18 6 6 18M6 6l12 12" strokeLinecap="round" />
        </svg>
      </button>
      {pointsNeeded !== undefined && pointsNeeded > 0 && (
        <p role="status" className="rounded-2xl bg-accent px-5 py-3.5 text-sm leading-relaxed">
          ينقصك{' '}
          <bdi dir="ltr" className="font-latin font-bold">
            {pointsNeeded}
          </bdi>{' '}
          نقطة لإتمام حجزك.{cover && ' ميّزنا لك أصغر باقة تكفي حجزك.'}
        </p>
      )}
      {blocked && <AccountIncompleteNotice needEmail={needEmail} needPhone={needPhone} />}
      {renderPackages()}
      <p className="text-center text-xs text-muted-foreground">
        {blocked ? (
          'أكمل حسابك أولاً لتتمكن من الشراء.'
        ) : (
          <>
            سعر النقطة المرجعي{' '}
            <bdi dir="ltr" className="font-latin">
              ${(REFERENCE_PRICE_CENTS_PER_POINT / 100).toFixed(2)}
            </bdi>{' '}
            · ستنتقل إلى صفحة الدفع الآمنة التابعة لبوابة الدفع.
          </>
        )}
      </p>
    </Dialog>
  );
}
