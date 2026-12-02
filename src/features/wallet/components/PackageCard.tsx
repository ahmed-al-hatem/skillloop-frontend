import { Button } from '@/shared/components/ui/Button';
import { PointsAmount } from '@/shared/components/ui/PointsAmount';
import { cn } from '@/shared/lib/cn';
import { formatPoints } from '@/shared/lib/format';
import { formatPrice } from '../lib/payments';
import type { PointPackage } from '../schemas/payment.schema';
import { WalletIcon } from './WalletIcon';

const CHECK = 'M20 6 9 17l-5-5';

export type PackageCardProps = {
  pkg: PointPackage;
  /** Highlighted card with a badge, e.g. «تكفي حجزك». */
  badge?: string;
  onBuy: (pkg: PointPackage) => void;
  isBuying: boolean;
  disabled: boolean;
};

/** One package of the buy dialog. Every number comes from `GET /point-packages`. */
export function PackageCard({ pkg, badge, onBuy, isBuying, disabled }: PackageCardProps) {
  const highlighted = Boolean(badge);

  return (
    <article
      role="listitem"
      aria-label={pkg.nameAr}
      className={cn(
        'relative flex flex-col gap-4 rounded-2xl border bg-surface-raised p-5',
        highlighted ? 'border-[1.5px] border-primary shadow-lg shadow-primary/15' : 'border-border',
      )}
    >
      {badge && (
        <span className="absolute start-5 -top-3 rounded-full bg-primary px-3 py-0.5 text-xs font-bold text-primary-foreground">
          {badge}
        </span>
      )}
      <div className="flex flex-col gap-0.5">
        <b className="text-lg">{pkg.nameAr}</b>
        <span dir="ltr" className="text-start font-latin text-xs text-muted-foreground">
          {pkg.nameEn}
        </span>
      </div>
      <div className="flex items-baseline gap-2">
        <PointsAmount value={pkg.points} size="md" className="text-[32px] font-extrabold" />
        <span className="text-sm text-muted-foreground">نقطة</span>
      </div>
      <b dir="ltr" className="text-start font-latin text-xl">
        {formatPrice(pkg.priceCents, pkg.currency)}{' '}
        <span className="text-sm font-medium text-muted-foreground">{pkg.currency}</span>
      </b>
      <Button
        variant={highlighted ? 'primary' : 'outline'}
        className="h-11 font-bold"
        isLoading={isBuying}
        disabled={disabled}
        onClick={() => onBuy(pkg)}
      >
        اشترِ {pkg.nameAr}
      </Button>
      <p className="flex items-center gap-2 text-[13px] text-muted-foreground">
        <WalletIcon d={CHECK} className="size-3.5 text-success" />
        <span>
          <bdi dir="ltr" className="font-latin">
            {formatPoints(pkg.points)}
          </bdi>{' '}
          نقطة تُضاف إلى رصيدك
        </span>
      </p>
    </article>
  );
}
