import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { ROUTES } from '@/shared/constants/routes';
import type { CheckoutStep } from '../lib/checkoutSteps';
import type { PaymentMethod } from '../schemas/payment.schema';
import { CheckoutStepper } from './CheckoutStepper';
import { MockDataNotice } from './MockDataNotice';
import { WalletIcon } from './WalletIcon';

export type CheckoutShellProps = {
  step: CheckoutStep;
  method: PaymentMethod;
  /** The order summary column (wide screens). */
  aside?: ReactNode;
  /** Collapsed order line above the card (narrow screens). */
  summaryBar?: ReactNode;
  children: ReactNode;
};

/** Frame of every checkout page: «دفع آمن» + close, the four steps, the page and the order summary. */
export function CheckoutShell({ step, method, aside, summaryBar, children }: CheckoutShellProps) {
  return (
    <div className="mx-auto flex w-full max-w-[1180px] flex-col gap-5 px-4 pt-5 pb-14 sm:px-6">
      <div className="flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-success">
          <WalletIcon d="M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4" className="size-4" />
          دفع آمن
        </span>
        <Link
          to={ROUTES.profileTab('wallet')}
          aria-label="إغلاق والعودة إلى المحفظة"
          className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg px-1 text-sm font-semibold text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <WalletIcon d="M18 6 6 18M6 6l12 12" className="size-4.5" />
          <span className="hidden sm:inline">إغلاق</span>
        </Link>
      </div>
      <CheckoutStepper step={step} method={method} />
      <MockDataNotice />
      <div className="flex flex-col items-start gap-6 lg:flex-row">
        <div className="flex w-full min-w-0 flex-1 flex-col gap-4">
          {summaryBar}
          {children}
        </div>
        {aside && <aside className="hidden w-full max-w-[380px] shrink-0 lg:block">{aside}</aside>}
      </div>
    </div>
  );
}
