import { cn } from '@/shared/lib/cn';
import { checkoutStepNames, type CheckoutStep } from '../lib/checkoutSteps';
import type { PaymentMethod } from '../schemas/payment.schema';
import { WalletIcon } from './WalletIcon';

export type CheckoutStepperProps = {
  step: CheckoutStep;
  method: PaymentMethod;
};

/** «الخطوة X من 4». Wide screens show four labelled segments; phones show the current step only. */
export function CheckoutStepper({ step, method }: CheckoutStepperProps) {
  const names: readonly string[] = checkoutStepNames(method);
  const next = names[step];

  return (
    <nav aria-label="خطوات الدفع" className="flex flex-col gap-2.5">
      <div className="flex items-end justify-between gap-3 sm:hidden">
        <div className="flex flex-col gap-0.5">
          <span className="text-xs font-semibold text-muted-foreground">
            الخطوة <bdi className="font-latin">{step}</bdi> من <bdi className="font-latin">4</bdi>
          </span>
          <b className="text-[17px]">{names[step - 1]}</b>
        </div>
        {next && <span className="text-xs text-muted-foreground">التالي: {next}</span>}
      </div>
      <ol className="grid grid-cols-4 gap-2">
        {names.map((name, i) => {
          const n = i + 1;
          const done = n < step;
          const current = n === step;
          return (
            <li
              key={name}
              aria-current={current ? 'step' : undefined}
              className="flex min-w-0 flex-col gap-2.5"
            >
              <span
                aria-hidden="true"
                className={cn('h-1 rounded-full', done || current ? 'bg-primary' : 'bg-border')}
              />
              <span className="hidden min-w-0 items-center gap-2 sm:flex">
                <span
                  aria-hidden="true"
                  className={cn(
                    'flex size-5 shrink-0 items-center justify-center rounded-full',
                    done
                      ? 'bg-primary text-primary-foreground'
                      : current
                        ? 'border-[6px] border-primary bg-surface-raised'
                        : 'border-[1.5px] border-input',
                  )}
                >
                  {done && <WalletIcon d="M20 6 9 17l-5-5" className="size-2.5 stroke-[4]" />}
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="text-[11px] text-muted-foreground">
                    الخطوة <bdi className="font-latin">{n}</bdi>
                    {done && <span className="sr-only"> (مكتملة)</span>}
                  </span>
                  <span
                    className={cn(
                      'truncate text-sm',
                      current ? 'font-bold' : done ? 'font-semibold' : 'text-muted-foreground',
                    )}
                  >
                    {name}
                  </span>
                </span>
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
