import { Link } from 'react-router';
import { PointsAmount } from '@/shared/components/ui/PointsAmount';
import { cn } from '@/shared/lib/cn';
import { formatPoints } from '@/shared/lib/format';
import { formatPrice } from '../lib/payments';
import { formatPerPoint } from '../lib/perPoint';
import type { PointPackage } from '../schemas/payment.schema';
import { WalletIcon } from './WalletIcon';

const CHECK = 'M20 6 9 17l-5-5';

export type PackageCardProps = {
  pkg: PointPackage;
  /** Highlighted card with a badge on its top edge, e.g. «تكفي حجزك». */
  badge?: string;
  /** Checkout page of this package. The «اشترِ» button is a real link to it. */
  to: string;
  /** Called when the link is followed (the dialog closes itself). */
  onNavigate: () => void;
  /** Buying is not possible yet (account incomplete): the button is shown but not a link. */
  disabled: boolean;
};

const ctaBase =
  'inline-flex h-12 w-full items-center justify-center rounded-xl text-base font-bold transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface-raised focus-visible:outline-none';

/** One package of the buy dialog. Every number comes from `GET /point-packages`. */
export function PackageCard({ pkg, badge, to, onNavigate, disabled }: PackageCardProps) {
  const highlighted = Boolean(badge);
  const perPoint = formatPerPoint(pkg.priceCents, pkg.points, pkg.currency);
  const hover = !disabled;
  const ctaTone = highlighted
    ? cn('bg-primary text-primary-foreground', hover && 'hover:bg-primary/90')
    : cn(
        'border border-input bg-background',
        hover && 'hover:bg-accent hover:text-accent-foreground',
      );
  const benefits = [
    <>
      <bdi dir="ltr" className="font-latin">
        {formatPoints(pkg.points)}
      </bdi>{' '}
      نقطة تُضاف إلى رصيدك
    </>,
    'ادفع ببطاقة بنكية أو شام كاش',
  ];

  return (
    <article
      role="listitem"
      aria-label={pkg.nameAr}
      className={cn(
        'relative flex flex-col gap-5 rounded-2xl border bg-surface-raised p-6',
        highlighted ? 'border-[1.5px] border-primary shadow-lg shadow-primary/15' : 'border-border',
      )}
    >
      {badge && (
        <span className="absolute inset-x-0 -top-[13px] mx-auto inline-flex h-[26px] w-fit items-center rounded-full bg-primary px-3.5 text-xs font-bold text-primary-foreground">
          {badge}
        </span>
      )}
      <div className="flex flex-col gap-0.5">
        <b className="text-lg">{pkg.nameAr}</b>
        <span dir="ltr" className="text-start font-latin text-xs text-muted-foreground">
          {pkg.nameEn}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <PointsAmount
          value={pkg.points}
          size="md"
          className="text-[34px] leading-none font-extrabold"
        />
        <span className="text-sm text-muted-foreground">نقطة</span>
      </div>
      <b dir="ltr" className="text-start font-latin text-xl">
        {formatPrice(pkg.priceCents, pkg.currency)}{' '}
        <span className="text-sm font-medium text-muted-foreground">{pkg.currency}</span>
      </b>
      {perPoint && (
        <p className="-mt-3 text-[13px] text-muted-foreground">
          ≈{' '}
          <bdi dir="ltr" className="font-latin">
            {perPoint} {pkg.currency}
          </bdi>{' '}
          للنقطة الواحدة
        </p>
      )}
      {disabled ? (
        <button
          type="button"
          aria-disabled="true"
          className={cn(ctaBase, ctaTone, 'cursor-not-allowed opacity-50')}
        >
          اشترِ
          <span className="sr-only"> {pkg.nameAr}</span>
        </button>
      ) : (
        <Link to={to} onClick={onNavigate} className={cn(ctaBase, ctaTone)}>
          اشترِ
          <span className="sr-only"> {pkg.nameAr}</span>
        </Link>
      )}
      <ul className="flex flex-col gap-2 text-[13px] text-muted-foreground">
        {benefits.map((text, i) => (
          <li key={i} className="flex items-center gap-2">
            <WalletIcon d={CHECK} className="size-3.5 shrink-0 text-success" />
            <span>{text}</span>
          </li>
        ))}
      </ul>
    </article>
  );
}
