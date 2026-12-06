import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router';
import { env } from '@/config/env';
import { Spinner } from '@/shared/components/ui/Spinner';
import { formatPoints } from '@/shared/lib/format';
import { formatPrice } from '../lib/payments';
import type { PointPackage } from '../schemas/payment.schema';
import { SimulatedCheckoutDialog } from './SimulatedCheckoutDialog';

/** A short pause so the member sees where they are going before the browser leaves. */
const REDIRECT_DELAY_MS = 1400;

export type StripeRedirectCardProps = {
  pkg: PointPackage;
  checkoutUrl: string;
  /** Back to the payment methods. */
  cancelTo: string;
};

/**
 * The page inside this app that `url` points to, or `null` for another site. The mock gateway
 * sends the member straight back to our own result page.
 */
function inAppPath(url: string) {
  const target = new URL(url, window.location.href);
  return target.origin === window.location.origin ? `${target.pathname}${target.search}` : null;
}

/**
 * Step 3 while the browser is sent to the gateway: «جارٍ التحويل إلى Stripe». A return link to
 * this app (the mock gateway) opens in the app, without reloading the whole page.
 */
export function StripeRedirectCard({ pkg, checkoutUrl, cancelTo }: StripeRedirectCardProps) {
  const target = new URL(checkoutUrl, window.location.href);
  const simulated = target.href.startsWith(`${env.API_URL}/payments/simulated-checkout/`);
  const navigate = useNavigate();

  useEffect(() => {
    if (simulated) return;
    const timer = window.setTimeout(() => {
      // Hosted checkout needs browser navigation even when the API shares the app's origin.
      const path = env.USE_MOCKS ? inAppPath(checkoutUrl) : null;
      if (path) void navigate(path, { replace: true });
      else window.location.assign(checkoutUrl);
    }, REDIRECT_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [checkoutUrl, navigate, simulated]);

  if (simulated) {
    return (
      <SimulatedCheckoutDialog
        pkg={pkg}
        checkoutUrl={target.href}
        onClose={() => void navigate(cancelTo, { replace: true })}
      />
    );
  }

  return (
    <section
      aria-labelledby="redirect-title"
      className="flex flex-col items-center gap-5 rounded-2xl border border-border bg-surface-raised p-6 text-center shadow-sm sm:p-10"
    >
      <div role="status" className="flex flex-col items-center gap-3">
        <span className="flex size-16 items-center justify-center rounded-full bg-accent text-primary">
          <Spinner label="جارٍ التحويل" className="size-8" />
        </span>
        <h1 id="redirect-title" className="text-xl font-extrabold">
          ننقلك إلى صفحة الدفع الآمنة
        </h1>
        <p className="max-w-[420px] text-sm leading-[1.8] text-muted-foreground">
          يستغرق ذلك ثوانٍ. لا تغلق الصفحة ولا تضغط زر الرجوع.
        </p>
      </div>
      <div className="flex items-center gap-3 text-sm font-semibold" aria-hidden="true">
        <span className="rounded-lg bg-muted px-3 py-1.5">SkillLoop</span>
        <span className="text-muted-foreground">⟵</span>
        <span className="rounded-lg bg-muted px-3 py-1.5">Stripe</span>
      </div>
      <dl className="flex w-full max-w-[380px] flex-col gap-2 rounded-xl bg-muted px-4 py-3 text-[13px]">
        <div className="flex justify-between gap-3">
          <dt className="text-muted-foreground">الباقة</dt>
          <dd className="font-bold">
            {pkg.nameAr} · <bdi className="font-latin">{formatPoints(pkg.points)}</bdi> نقطة
          </dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-muted-foreground">المبلغ</dt>
          <dd dir="ltr" className="font-latin font-bold">
            {formatPrice(pkg.priceCents, pkg.currency)} {pkg.currency}
          </dd>
        </div>
      </dl>
      <div className="flex flex-col items-center gap-1 text-sm">
        <a
          href={checkoutUrl}
          className="inline-flex min-h-11 items-center font-semibold text-primary"
        >
          لم يتم الانتقال؟ افتح صفحة الدفع يدوياً
        </a>
        <Link
          to={cancelTo}
          className="inline-flex min-h-11 items-center font-semibold text-muted-foreground hover:text-foreground"
        >
          إلغاء والعودة إلى طرق الدفع
        </Link>
      </div>
    </section>
  );
}
