import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { env } from '@/config/env';
import { useCurrentUser } from '@/features/auth';
import { Button } from '@/shared/components/ui/Button';
import { ROUTES } from '@/shared/constants/routes';
import { useCreatePayment } from '../api/payments.queries';
import { AccountIncompleteNotice } from '../components/AccountIncompleteNotice';
import { BuyErrorAlert } from '../components/BuyErrorAlert';
import { CardBrands } from '../components/CardBrands';
import { CheckoutPackageFallback } from '../components/CheckoutPackageFallback';
import { CheckoutShell } from '../components/CheckoutShell';
import { MethodOption } from '../components/MethodOption';
import { OrderSummary } from '../components/OrderSummary';
import { OrderSummaryDisclosure } from '../components/OrderSummaryDisclosure';
import { TermsCheckbox } from '../components/TermsCheckbox';
import { useBuyPointsHref } from '../hooks/useBuyPointsHref';
import { useCheckoutPackage } from '../hooks/useCheckoutPackage';
import { buyError, type BuyError } from '../lib/buyErrors';
import { formatPrice } from '../lib/payments';
import type { PaymentMethod } from '../schemas/payment.schema';

/** Router state handed to the card review page: the terms were already accepted here. */
export type CheckoutLocationState = { termsAccepted?: boolean };

/**
 * `/checkout?package=<id>` — step 2: how to pay. The package comes from the URL, so a reload keeps
 * it. Card → review page (no payment exists yet); Sham Cash → starts the payment now (the
 * reference and the 60-minute window belong to it) and opens its transfer page.
 */
export function CheckoutMethodPage() {
  const checkout = useCheckoutPackage();
  const buyHref = useBuyPointsHref();
  const navigate = useNavigate();
  const { data: user } = useCurrentUser();
  const create = useCreatePayment();
  const [method, setMethod] = useState<PaymentMethod | null>(env.USE_MOCKS ? null : 'STRIPE');
  const [terms, setTerms] = useState(false);
  const [error, setError] = useState<BuyError | null>(null);

  if (checkout.state !== 'ready') return <CheckoutPackageFallback state={checkout} />;
  const { pkg, returnTo } = checkout;

  const accountBlock = error?.kind === 'account' ? error.block : null;
  const needEmail = user?.emailVerified === false || accountBlock === 'EMAIL_NOT_VERIFIED';
  const needPhone = (user !== undefined && !user.phone) || accountBlock === 'PHONE_REQUIRED';
  const blocked = needEmail || needPhone;
  const price = `${formatPrice(pkg.priceCents, pkg.currency)} ${pkg.currency}`;
  const canContinue = Boolean(method) && terms && !blocked;

  function submit() {
    if (!method || !canContinue) return;
    setError(null);
    if (method === 'STRIPE') {
      void navigate(ROUTES.checkoutStripeFor(pkg.id, returnTo), {
        state: { termsAccepted: true } satisfies CheckoutLocationState,
      });
      return;
    }
    create.mutate(
      { packageId: pkg.id, acceptTerms: true, method: 'SHAM_CASH', returnTo },
      {
        onSuccess: ({ payment }) => void navigate(ROUTES.checkoutSham(payment.id)),
        onError: (err) => setError(buyError(err)),
      },
    );
  }

  const helper = blocked
    ? 'أكمل حسابك أولاً لتتمكن من الشراء.'
    : !method
      ? 'اختر طريقة الدفع للمتابعة'
      : !terms
        ? 'وافق على شروط الشراء للمتابعة'
        : null;
  const buyLink = buyHref;

  return (
    <>
      <title>اختيار طريقة الدفع · SkillLoop</title>
      <CheckoutShell
        step={2}
        method={method ?? 'STRIPE'}
        aside={<OrderSummary pkg={pkg} method={method} changeTo={buyLink} />}
        summaryBar={<OrderSummaryDisclosure pkg={pkg} />}
      >
        <section
          aria-labelledby="method-title"
          className="flex flex-col gap-5 rounded-2xl border border-border bg-surface-raised p-5 shadow-sm sm:p-8"
        >
          <div className="flex flex-col gap-1.5">
            <h1 id="method-title" className="text-xl font-extrabold sm:text-2xl">
              اختر طريقة الدفع
            </h1>
            <p className="text-[15px] leading-[1.7] text-muted-foreground">
              ستدفع{' '}
              <b dir="ltr" className="font-latin text-foreground">
                {price}
              </b>{' '}
              مقابل <b className="text-foreground">{pkg.points} نقطة</b>.
            </p>
          </div>
          {blocked && <AccountIncompleteNotice needEmail={needEmail} needPhone={needPhone} />}
          {error && !blocked && <BuyErrorAlert error={error} />}
          <fieldset className="flex flex-col gap-3 border-0 p-0" disabled={create.isPending}>
            <legend className="sr-only">طريقة الدفع</legend>
            <MethodOption
              method="STRIPE"
              selected={method === 'STRIPE'}
              onSelect={setMethod}
              caption={<CardBrands className="mt-0.5" />}
              timing={{ label: 'فوراً', tone: 'success' }}
              detail="ستُدخل بيانات بطاقتك في صفحة Stripe الآمنة، ثم تعود إلى SkillLoop وتُضاف النقاط فور نجاح الدفع."
            />
            {env.USE_MOCKS && (
              <MethodOption
                method="SHAM_CASH"
                selected={method === 'SHAM_CASH'}
                onSelect={setMethod}
                caption="تحويل من تطبيق شام كاش"
                timing={{ label: 'بعد المراجعة', tone: 'warning' }}
                detail="سنعرض لك رقم المحفظة والمبلغ لتحوّل من التطبيق، ثم ترفع صورة الإشعار ورقم العملية. يراجعها فريقنا ثم نضيف النقاط."
              />
            )}
          </fieldset>
          <TermsCheckbox checked={terms} onChange={setTerms} disabled={create.isPending} />
          <div className="flex flex-col gap-2.5">
            <Button
              className="h-[52px] w-full rounded-xl text-base font-bold"
              disabled={!canContinue}
              isLoading={create.isPending}
              onClick={submit}
            >
              {!method
                ? 'اختر طريقة الدفع'
                : method === 'SHAM_CASH'
                  ? 'متابعة بشام كاش'
                  : 'متابعة بالبطاقة البنكية'}
            </Button>
            {helper && (
              <p aria-live="polite" className="text-center text-[13px] text-muted-foreground">
                {helper}
              </p>
            )}
            <Link
              to={buyLink}
              className="inline-flex min-h-11 items-center justify-center text-sm font-semibold text-muted-foreground hover:text-foreground"
            >
              الرجوع إلى الباقات
            </Link>
          </div>
        </section>
      </CheckoutShell>
    </>
  );
}
