import { Link } from 'react-router';
import { PointsAmount } from '@/shared/components/ui/PointsAmount';
import { Skeleton } from '@/shared/components/ui/Skeleton';
import { cn } from '@/shared/lib/cn';
import { formatPoints } from '@/shared/lib/format';
import {
  balanceAfterPurchase,
  formatMoney,
  packageDescription,
  savingPct,
} from '../lib/packageDisplay';
import { formatPerPoint } from '../lib/perPoint';
import type { PointPackage } from '../schemas/payment.schema';
import { WalletIcon } from './WalletIcon';

const CHECK = 'M20 6 9 17l-5-5';

export type PackageBadge = {
  label: string;
  /** `popular` = phosphor pill, `info` = violet pill (e.g. «تكفي حجزك»). */
  tone: 'popular' | 'info';
};

export type PackageCardProps = {
  pkg: PointPackage;
  /** Highlighted card: badge on its top edge, primary border, filled button. */
  badge?: PackageBadge;
  /** Checkout page of this package. The «اشترِ» button is a real link to it. */
  to: string;
  /** Called when the link is followed (the dialog closes itself). */
  onNavigate: () => void;
  /** Buying is not possible yet (account incomplete): the button is shown but not a link. */
  disabled: boolean;
  /** Wallet balance as the backend sent it; `undefined` while it loads. */
  pointsAvailable?: number;
  /** The wallet request failed: the «رصيدك بعد الشراء» row is left out. */
  balanceUnavailable?: boolean;
};

const ctaBase =
  'inline-flex h-12 w-full items-center justify-center rounded-xl text-base font-bold transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface-raised focus-visible:outline-none';

type RowProps = { tone?: 'normal' | 'saving'; children: React.ReactNode };

function Row({ tone = 'normal', children }: RowProps) {
  const saving = tone === 'saving';
  return (
    <li className="flex items-center gap-2.5 text-sm">
      <span
        aria-hidden="true"
        className={cn(
          'flex size-5 shrink-0 items-center justify-center rounded-md',
          saving ? 'bg-secondary text-secondary-foreground' : 'bg-accent text-primary',
        )}
      >
        <WalletIcon d={CHECK} className="size-3" />
      </span>
      <span className={cn(saving && 'font-bold text-success')}>{children}</span>
    </li>
  );
}

const num = (n: number) => (
  <bdi dir="ltr" className="font-latin">
    {formatPoints(n)}
  </bdi>
);

/** One package of the buy dialog. Numbers come from `GET /point-packages`; see `packageDisplay.ts` for the stand-ins. */
export function PackageCard({
  pkg,
  badge,
  to,
  onNavigate,
  disabled,
  pointsAvailable,
  balanceUnavailable = false,
}: PackageCardProps) {
  const highlighted = Boolean(badge);
  const perPoint = formatPerPoint(pkg.priceCents, pkg.points, pkg.currency);
  const description = packageDescription(pkg.code);
  const saving = savingPct(pkg);
  const hover = !disabled;
  const ctaTone = highlighted
    ? cn('bg-primary text-primary-foreground', hover && 'hover:bg-primary/90')
    : cn('border border-primary bg-transparent text-primary', hover && 'hover:bg-accent');

  return (
    <article
      role="listitem"
      aria-label={pkg.nameEn}
      className={cn(
        'relative flex flex-col items-stretch rounded-[18px] border bg-surface-raised px-5 pt-6 pb-5',
        highlighted
          ? 'border-[1.5px] border-primary shadow-[0_12px_36px_-8px] shadow-primary/25'
          : 'border-border',
      )}
    >
      {badge && (
        <span
          className={cn(
            'absolute inset-x-0 -top-[13px] mx-auto inline-flex h-[26px] w-fit items-center rounded-full px-3.5 text-xs font-bold',
            badge.tone === 'popular'
              ? 'bg-secondary text-secondary-foreground'
              : 'bg-primary text-primary-foreground',
          )}
        >
          {badge.label}
        </span>
      )}
      <b dir="ltr" className="text-center font-latin text-xl">
        {pkg.nameEn}
      </b>
      {/* Keeps the three cards aligned when a package has no description. */}
      <p className="mt-1 min-h-5 text-center text-[13px] text-muted-foreground">{description}</p>
      <div className="mt-3 flex items-center justify-center gap-2">
        <PointsAmount
          value={pkg.points}
          size="lg"
          className="text-[40px] leading-none font-extrabold [&_img]:size-10"
        />
        <span className="text-sm font-bold text-muted-foreground">نقطة</span>
      </div>
      <b dir="ltr" className="mt-2 text-center font-latin text-[28px] leading-tight text-primary">
        {formatMoney(pkg.priceCents, pkg.currency)}
      </b>
      <p className="mt-1 mb-4 text-center text-xs text-muted-foreground">
        {perPoint && (
          <>
            ≈{' '}
            <bdi dir="ltr" className="font-latin">
              {perPoint}
            </bdi>{' '}
            للنقطة الواحدة
          </>
        )}
      </p>
      {disabled ? (
        <button
          type="button"
          aria-disabled="true"
          className={cn(ctaBase, ctaTone, 'cursor-not-allowed opacity-50')}
        >
          اشترِ
          <span className="sr-only"> {pkg.nameEn}</span>
        </button>
      ) : (
        <Link to={to} onClick={onNavigate} className={cn(ctaBase, ctaTone)}>
          اشترِ
          <span className="sr-only"> {pkg.nameEn}</span>
        </Link>
      )}
      <ul className="mt-4 flex flex-col gap-3.5">
        <Row>{num(pkg.points)} نقطة تُضاف إلى رصيدك</Row>
        <Row tone={saving > 0 ? 'saving' : 'normal'}>
          {saving > 0 ? (
            <>
              توفير <bdi dir="ltr">{saving}%</bdi> عن السعر المرجعي
            </>
          ) : (
            'بالسعر المرجعي للنقطة'
          )}
        </Row>
        {!balanceUnavailable && (
          <Row>
            رصيدك بعد الشراء{' '}
            {pointsAvailable === undefined ? (
              <Skeleton className="inline-block h-4 w-8 align-middle" />
            ) : (
              <b>{num(balanceAfterPurchase(pointsAvailable, pkg))}</b>
            )}
          </Row>
        )}
      </ul>
    </article>
  );
}
