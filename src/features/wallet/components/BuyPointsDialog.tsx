import { useNavigate } from 'react-router';
import { env } from '@/config/env';
import { useCurrentUser } from '@/features/auth';
import { ErrorState } from '@/shared/components/ErrorState';
import { Button } from '@/shared/components/ui/Button';
import { Dialog } from '@/shared/components/ui/Dialog';
import { PointsAmount } from '@/shared/components/ui/PointsAmount';
import { Skeleton } from '@/shared/components/ui/Skeleton';
import { ROUTES } from '@/shared/constants/routes';
import { usePointPackages } from '../api/payments.queries';
import { useWallet } from '../api/wallet.queries';
import { safeReturnTo } from '../lib/buyErrors';
import type { PointPackage } from '../schemas/payment.schema';
import { AccountIncompleteNotice } from './AccountIncompleteNotice';
import { PackageCard } from './PackageCard';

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
  const navigate = useNavigate();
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

  function choose(pkg: PointPackage) {
    onOpenChange(false);
    void navigate(ROUTES.checkoutPackage(pkg.id, safeReturnTo(returnTo)));
  }

  function badgeFor(pkg: PointPackage) {
    if (cover?.id === pkg.id) return 'تكفي حجزك';
    if (!cover && packageId === pkg.id) return 'باقتك السابقة';
    return undefined;
  }

  function renderPackages() {
    if (packages.isPending)
      return (
        <div aria-busy="true" aria-label="جارٍ تحميل الباقات" className="grid gap-4 md:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-[300px] rounded-2xl" />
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
      <div role="list" aria-label="الباقات" className="grid gap-6 pt-3 md:grid-cols-3 md:gap-4">
        {sorted.map((pkg) => (
          <PackageCard
            key={pkg.id}
            pkg={pkg}
            badge={badgeFor(pkg)}
            onBuy={choose}
            isBuying={false}
            disabled={blocked}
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
      className="max-w-[1000px]"
      description={
        <span className="inline-flex flex-wrap items-center gap-1.5">
          رصيدك الحالي
          {wallet.data ? (
            <PointsAmount value={wallet.data.pointsAvailable} className="font-bold" />
          ) : (
            <Skeleton className="inline-block h-4 w-10" />
          )}
        </span>
      }
      footer={
        <Button variant="outline" onClick={() => onOpenChange(false)}>
          إغلاق
        </Button>
      }
    >
      {pointsNeeded !== undefined && pointsNeeded > 0 && (
        <p role="status" className="rounded-xl bg-accent px-4 py-3 text-sm leading-relaxed">
          ينقصك{' '}
          <bdi dir="ltr" className="font-latin font-bold">
            {pointsNeeded}
          </bdi>{' '}
          نقطة لإتمام حجزك.{cover && ' ميّزنا لك أصغر باقة تكفيه.'}
        </p>
      )}
      {blocked && <AccountIncompleteNotice needEmail={needEmail} needPhone={needPhone} />}
      {renderPackages()}
      <p className="text-xs text-muted-foreground">
        {blocked
          ? 'أكمل حسابك أولاً لتتمكن من الشراء.'
          : env.USE_MOCKS
            ? 'بعد اختيار الباقة ستختار طريقة الدفع (بطاقة بنكية أو شام كاش) وتراجع الطلب.'
            : 'بعد اختيار الباقة ستراجع الطلب وتتابع الدفع بالبطاقة البنكية.'}
      </p>
    </Dialog>
  );
}
