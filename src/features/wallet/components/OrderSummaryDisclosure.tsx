import pointsIconUrl from '@/shared/assets/brand/points.svg';
import { formatPoints } from '@/shared/lib/format';
import { formatPrice } from '../lib/payments';
import type { PointPackage } from '../schemas/payment.schema';
import { WalletIcon } from './WalletIcon';

export type OrderSummaryDisclosureProps = {
  pkg: Pick<PointPackage, 'nameAr' | 'points' | 'priceCents' | 'currency'>;
};

/** One line of the order for screens without the side summary; opens to the refund note. */
export function OrderSummaryDisclosure({ pkg }: OrderSummaryDisclosureProps) {
  return (
    <details className="group rounded-2xl border border-border bg-surface-raised lg:hidden">
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-3 px-4 py-3 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
        <img src={pointsIconUrl} alt="" className="size-7" />
        <span className="flex min-w-0 flex-1 flex-col">
          <b className="text-[15px]">{pkg.nameAr}</b>
          <span className="text-xs text-muted-foreground">
            <bdi dir="ltr" className="font-latin">
              {formatPoints(pkg.points)}
            </bdi>{' '}
            نقطة
          </span>
        </span>
        <b dir="ltr" className="font-latin text-lg">
          {formatPrice(pkg.priceCents, pkg.currency)} {pkg.currency}
        </b>
        <WalletIcon
          d="m6 9 6 6 6-6"
          className="text-muted-foreground transition-transform group-open:rotate-180"
        />
      </summary>
      <p className="border-t border-border-subtle px-4 py-3 text-[13px] text-muted-foreground">
        النقاط المشتراة غير قابلة للاسترداد. تُضاف إلى رصيدك فقط بعد تأكيد الدفع.
      </p>
    </details>
  );
}
