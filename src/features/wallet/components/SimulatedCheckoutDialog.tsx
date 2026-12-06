import { Button } from '@/shared/components/ui/Button';
import { Dialog } from '@/shared/components/ui/Dialog';
import { formatPoints } from '@/shared/lib/format';
import { formatPrice } from '../lib/payments';
import type { PointPackage } from '../schemas/payment.schema';
import { WalletIcon } from './WalletIcon';

export type SimulatedCheckoutDialogProps = {
  pkg: PointPackage;
  checkoutUrl: string;
  onClose: () => void;
};

export function SimulatedCheckoutDialog({
  pkg,
  checkoutUrl,
  onClose,
}: SimulatedCheckoutDialogProps) {
  const payUrl = new URL(checkoutUrl);
  payUrl.pathname = `${payUrl.pathname.replace(/\/$/, '')}/pay`;
  const failUrl = new URL(payUrl);
  failUrl.pathname = payUrl.pathname.replace(/\/pay$/, '/fail');

  return (
    <Dialog
      open
      onOpenChange={onClose}
      title="تأكيد الدفع التجريبي"
      description="لن يُخصم أي مبلغ حقيقي."
      icon={<WalletIcon d="M2 5h20v14H2zM2 10h20M6 15h4" />}
    >
      <dl className="flex flex-col gap-3 rounded-xl border border-border bg-surface-raised p-4 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">الباقة</dt>
          <dd className="text-end font-semibold">{pkg.nameAr}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">النقاط</dt>
          <dd className="font-semibold">
            <bdi dir="ltr" className="font-latin">
              {formatPoints(pkg.points)}
            </bdi>{' '}
            نقطة
          </dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">المبلغ التجريبي</dt>
          <dd className="font-semibold">
            <bdi dir="ltr" className="font-latin">
              {formatPrice(pkg.priceCents, pkg.currency)} {pkg.currency}
            </bdi>
          </dd>
        </div>
      </dl>
      {/* Native submission follows the gateway's 303 back to the payment result. */}
      <form method="post" action={payUrl.href} className="grid gap-2 sm:grid-cols-3">
        <Button type="submit">ادفع تجريبيًا</Button>
        <Button type="submit" variant="outline" formAction={failUrl.href}>
          محاكاة الفشل
        </Button>
        <Button variant="ghost" onClick={onClose}>
          إلغاء
        </Button>
      </form>
    </Dialog>
  );
}
