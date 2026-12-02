import type { ReactNode } from 'react';
import { Link } from 'react-router';
import pointsIconUrl from '@/shared/assets/brand/points.svg';
import { PointsAmount } from '@/shared/components/ui/PointsAmount';
import { Skeleton } from '@/shared/components/ui/Skeleton';
import { formatPoints } from '@/shared/lib/format';
import { useWallet } from '../api/wallet.queries';
import { PAYMENT_METHODS, formatPrice } from '../lib/payments';
import type { PaymentMethod, PointPackage } from '../schemas/payment.schema';
import { MethodIcon } from './MethodIcon';

export type OrderSummaryProps = {
  pkg: Pick<PointPackage, 'nameAr' | 'nameEn' | 'points' | 'priceCents' | 'currency'>;
  /** `null` until the member picks one. */
  method: PaymentMethod | null;
  /** «تغيير الباقة»; hidden when not set. */
  changeTo?: string;
};

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2.5 text-sm">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-semibold">{children}</dd>
    </div>
  );
}

/** The order next to the steps. Prices and the balance come from the API; nothing is computed here. */
export function OrderSummary({ pkg, method, changeTo }: OrderSummaryProps) {
  const wallet = useWallet();
  const price = `${formatPrice(pkg.priceCents, pkg.currency)} ${pkg.currency}`;

  return (
    <section
      aria-labelledby="order-summary-title"
      className="flex flex-col gap-4 rounded-2xl border border-border bg-surface-raised p-5 shadow-sm"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 id="order-summary-title" className="text-base font-extrabold">
          ملخص الطلب
        </h2>
        {changeTo && (
          <Link
            to={changeTo}
            className="inline-flex min-h-11 items-center text-[13px] font-semibold text-primary"
          >
            تغيير الباقة
          </Link>
        )}
      </div>
      <div className="flex items-center gap-3 rounded-xl bg-band p-3.5">
        <img src={pointsIconUrl} alt="" className="size-10" />
        <div className="flex min-w-0 flex-col">
          <b className="text-base">{pkg.nameAr}</b>
          <span dir="ltr" className="text-start font-latin text-xs text-muted-foreground">
            {pkg.nameEn}
          </span>
        </div>
      </div>
      <dl className="divide-y divide-border-subtle">
        <Row label="النقاط">
          <bdi dir="ltr" className="font-latin">
            {formatPoints(pkg.points)}
          </bdi>{' '}
          نقطة
        </Row>
        <Row label="السعر">
          <bdi dir="ltr" className="font-latin">
            {price}
          </bdi>
        </Row>
        <Row label="طريقة الدفع">
          {method ? (
            <span className="inline-flex items-center gap-2">
              <MethodIcon method={method} size="sm" />
              {PAYMENT_METHODS[method].label}
            </span>
          ) : (
            <span className="font-medium text-muted-foreground">لم تُختر بعد</span>
          )}
        </Row>
      </dl>
      <div className="flex items-baseline justify-between gap-3 border-t border-border pt-3">
        <span className="font-bold">الإجمالي</span>
        <b dir="ltr" className="font-latin text-2xl font-extrabold">
          {price}
        </b>
      </div>
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="text-muted-foreground">رصيدك الحالي</span>
        {wallet.data ? (
          <PointsAmount value={wallet.data.pointsAvailable} className="font-bold" />
        ) : (
          <Skeleton className="h-4 w-10" />
        )}
      </div>
      <p className="text-xs leading-relaxed text-muted-foreground">
        النقاط المشتراة غير قابلة للاسترداد. تُضاف إلى رصيدك فقط بعد تأكيد الدفع.
      </p>
    </section>
  );
}
