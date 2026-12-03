import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import { Button } from '@/shared/components/ui/Button';
import { ROUTES } from '@/shared/constants/routes';
import { useCreatePayment } from '../api/payments.queries';
import { BuyErrorAlert } from '../components/BuyErrorAlert';
import { CheckoutPackageFallback } from '../components/CheckoutPackageFallback';
import { CheckoutShell } from '../components/CheckoutShell';
import { OrderSummary } from '../components/OrderSummary';
import { OrderSummaryDisclosure } from '../components/OrderSummaryDisclosure';
import { StripeRedirectCard } from '../components/StripeRedirectCard';
import { TermsCheckbox } from '../components/TermsCheckbox';
import { WalletIcon } from '../components/WalletIcon';
import { useBuyPointsHref } from '../hooks/useBuyPointsHref';
import { useCheckoutPackage } from '../hooks/useCheckoutPackage';
import { buyError, checkoutReturnTo, type BuyError } from '../lib/buyErrors';
import { formatPrice } from '../lib/payments';
import type { CheckoutLocationState } from './CheckoutMethodPage';

const ASSURANCES = [
  'تنتقل إلى صفحة Stripe لإدخال بيانات البطاقة.',
  'لا تصل بيانات بطاقتك إلى SkillLoop.',
  'تعود تلقائياً وتُضاف النقاط فور تأكيد الدفع.',
];

/**
 * `/checkout/stripe?package=<id>` — step 3 for a card: review, then `POST /payments` and a redirect
 * to the gateway's `checkoutUrl`. The payment is only created when the member presses «ادفع», so
 * opening or reloading this page never starts one.
 */
export function StripeReviewPage() {
  const buyHref = useBuyPointsHref();
  const checkout = useCheckoutPackage();
  const location = useLocation();
  const create = useCreatePayment();
  const [accepted, setAccepted] = useState(
    (location.state as CheckoutLocationState | null)?.termsAccepted === true,
  );
  const [error, setError] = useState<BuyError | null>(null);
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);

  if (checkout.state !== 'ready') return <CheckoutPackageFallback state={checkout} />;
  const { pkg, returnTo } = checkout;
  const methodsLink = ROUTES.checkoutPackage(pkg.id, returnTo);
  const price = `${formatPrice(pkg.priceCents, pkg.currency)} ${pkg.currency}`;

  function pay() {
    if (!accepted) return;
    setError(null);
    create.mutate(
      { packageId: pkg.id, acceptTerms: true, returnTo: checkoutReturnTo(returnTo) },
      {
        onSuccess: ({ checkoutUrl: url }) => {
          if (url) setCheckoutUrl(url);
          else
            setError({
              kind: 'message',
              title: 'تعذّر بدء عملية الدفع',
              message: 'لم يُخصم أي مبلغ. حاول مرة أخرى بعد قليل.',
            });
        },
        onError: (err) => setError(buyError(err)),
      },
    );
  }

  return (
    <>
      <title>الدفع بالبطاقة · SkillLoop</title>
      <CheckoutShell
        step={3}
        method="STRIPE"
        aside={<OrderSummary pkg={pkg} method="STRIPE" changeTo={buyHref} />}
        summaryBar={<OrderSummaryDisclosure pkg={pkg} />}
      >
        {checkoutUrl ? (
          <StripeRedirectCard pkg={pkg} checkoutUrl={checkoutUrl} cancelTo={methodsLink} />
        ) : (
          <section
            aria-labelledby="review-title"
            className="flex flex-col gap-5 rounded-2xl border border-border bg-surface-raised p-5 shadow-sm sm:p-8"
          >
            <div className="flex flex-col gap-1.5">
              <h1 id="review-title" className="text-xl font-extrabold sm:text-2xl">
                الدفع بالبطاقة البنكية
              </h1>
              <p className="text-[15px] text-muted-foreground">
                تأكد من الطلب ثم انتقل إلى صفحة الدفع الآمنة.
              </p>
            </div>
            <dl className="divide-y divide-border-subtle rounded-xl bg-muted px-4 text-sm">
              <div className="flex justify-between gap-3 py-3">
                <dt className="text-muted-foreground">الباقة</dt>
                <dd className="font-bold">
                  {pkg.nameAr} · <bdi className="font-latin">{pkg.points}</bdi> نقطة
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3 py-3">
                <dt className="text-muted-foreground">طريقة الدفع</dt>
                <dd className="flex items-center gap-3 font-bold">
                  بطاقة بنكية
                  <Link
                    to={methodsLink}
                    className="inline-flex min-h-11 items-center text-[13px] font-semibold text-primary"
                  >
                    تغيير
                  </Link>
                </dd>
              </div>
              <div className="flex justify-between gap-3 py-3">
                <dt className="text-muted-foreground">المبلغ الإجمالي</dt>
                <dd dir="ltr" className="font-latin text-lg font-extrabold">
                  {price}
                </dd>
              </div>
            </dl>
            <ul className="flex flex-col gap-2.5 text-sm leading-[1.7]">
              {ASSURANCES.map((text) => (
                <li key={text} className="flex items-start gap-2.5">
                  <WalletIcon d="M20 6 9 17l-5-5" className="mt-1.5 size-3.5 text-success" />
                  {text}
                </li>
              ))}
            </ul>
            {error && <BuyErrorAlert error={error} />}
            {!(location.state as CheckoutLocationState | null)?.termsAccepted && (
              <TermsCheckbox
                checked={accepted}
                onChange={setAccepted}
                disabled={create.isPending}
              />
            )}
            <div className="flex flex-col gap-2.5">
              <Button
                className="h-[52px] w-full rounded-xl text-base font-bold"
                disabled={!accepted}
                isLoading={create.isPending}
                aria-busy={create.isPending}
                onClick={pay}
              >
                {create.isPending
                  ? 'جارٍ تجهيز الدفع الآمن…'
                  : error
                    ? 'حاول مرة أخرى'
                    : `ادفع ${price} بأمان`}
              </Button>
              {!accepted && (
                <p className="text-center text-[13px] text-muted-foreground">
                  وافق على شروط الشراء للمتابعة
                </p>
              )}
              <Link
                to={methodsLink}
                className="inline-flex min-h-11 items-center justify-center text-sm font-semibold text-muted-foreground hover:text-foreground"
              >
                تغيير طريقة الدفع
              </Link>
            </div>
          </section>
        )}
      </CheckoutShell>
    </>
  );
}
