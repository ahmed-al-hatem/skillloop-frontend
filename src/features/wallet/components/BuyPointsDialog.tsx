import { useId, useState } from 'react';
import { useCurrentUser } from '@/features/auth';
import { ErrorState } from '@/shared/components/ErrorState';
import { Button } from '@/shared/components/ui/Button';
import { Dialog } from '@/shared/components/ui/Dialog';
import { PointsAmount } from '@/shared/components/ui/PointsAmount';
import { Skeleton } from '@/shared/components/ui/Skeleton';
import { cn } from '@/shared/lib/cn';
import { useCreatePayment, usePointPackages } from '../api/payments.queries';
import { useWallet } from '../api/wallet.queries';
import { buyError, safeReturnTo, type BuyError } from '../lib/buyErrors';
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
 * «اشحن نقاطك»: packages from `GET /point-packages`, the non-refundable terms, then
 * `POST /payments` and a redirect to the gateway's `checkoutUrl`. Points are added only once the
 * gateway confirms (result page `/me/payments/:id`).
 */
export function BuyPointsDialog({
  open,
  onOpenChange,
  pointsNeeded,
  packageId,
  returnTo,
}: BuyPointsDialogProps) {
  const termsId = useId();
  const { data: user } = useCurrentUser();
  const wallet = useWallet({ enabled: open });
  const packages = usePointPackages({ enabled: open });
  const create = useCreatePayment();
  const [accepted, setAccepted] = useState(false);
  const [nudge, setNudge] = useState(false);
  const [buyingId, setBuyingId] = useState<string | null>(null);
  const [error, setError] = useState<BuyError | null>(null);

  const accountBlock = error?.kind === 'account' ? error.block : null;
  const needEmail = user?.emailVerified === false || accountBlock === 'EMAIL_NOT_VERIFIED';
  const needPhone = (user !== undefined && !user.phone) || accountBlock === 'PHONE_REQUIRED';
  const blocked = needEmail || needPhone;

  const sorted = [...(packages.data ?? [])].sort((a, b) => a.sortOrder - b.sortOrder);
  // Comparison only, no arithmetic: the smallest package whose points cover what's missing.
  const cover = pointsNeeded
    ? [...sorted].sort((a, b) => a.points - b.points).find((p) => p.points >= pointsNeeded)
    : undefined;

  function close(next: boolean) {
    if (buyingId) return;
    onOpenChange(next);
  }

  function buy(pkg: PointPackage) {
    if (!accepted) {
      setNudge(true);
      return;
    }
    setError(null);
    setBuyingId(pkg.id);
    create.mutate(
      { packageId: pkg.id, acceptTerms: true, returnTo: safeReturnTo(returnTo) },
      {
        onSuccess: ({ checkoutUrl }) => {
          if (checkoutUrl) window.location.assign(checkoutUrl);
        },
        onError: (err) => {
          setBuyingId(null);
          const next = buyError(err);
          setError(next);
          if (next.kind === 'message') void packages.refetch();
        },
      },
    );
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
            onBuy={buy}
            isBuying={buyingId === pkg.id}
            disabled={blocked || (buyingId !== null && buyingId !== pkg.id)}
          />
        ))}
      </div>
    );
  }

  return (
    <Dialog
      open={open}
      onOpenChange={close}
      dismissible={!buyingId}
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
        <Button variant="outline" disabled={Boolean(buyingId)} onClick={() => close(false)}>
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
      {error?.kind === 'message' && (
        <div role="alert" className="flex flex-col gap-0.5 rounded-xl bg-danger-muted px-4 py-3">
          <b className="text-sm text-danger">{error.title}</b>
          <span className="text-sm text-foreground/85">{error.message}</span>
        </div>
      )}
      {renderPackages()}
      <div className="flex flex-col gap-2">
        <label
          htmlFor={termsId}
          className={cn(
            'flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-sm leading-relaxed',
            nudge && !accepted ? 'border-primary' : 'border-input',
          )}
        >
          <input
            id={termsId}
            type="checkbox"
            checked={accepted}
            onChange={(e) => {
              setAccepted(e.target.checked);
              setNudge(false);
            }}
            className="mt-1 size-4 shrink-0 accent-primary"
          />
          أوافق على أن النقاط المشتراة لا تُسترد ولا يمكن تحويلها إلى مال.
        </label>
        <span
          aria-live="polite"
          className={cn('text-xs', nudge && !accepted ? 'text-primary' : 'text-muted-foreground')}
        >
          {blocked
            ? 'أكمل حسابك أولاً لتتمكن من الشراء.'
            : nudge && !accepted
              ? 'وافق على الشرط أعلاه للمتابعة.'
              : 'ستنتقل إلى صفحة الدفع الآمنة التابعة لبوابة الدفع.'}
        </span>
      </div>
    </Dialog>
  );
}
