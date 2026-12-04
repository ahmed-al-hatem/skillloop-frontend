import { Link } from 'react-router';
import { StatusBadge } from '@/shared/components/ui/StatusBadge';
import { ROUTES } from '@/shared/constants/routes';
import { cn } from '@/shared/lib/cn';
import type { MissingActivation } from '../lib/bookingEligibility';
import { primaryActionClass, secondaryActionClass } from '../lib/bookingUi';
import type { BookingIconName } from '../lib/bookingIcons';
import { BookingIcon } from './BookingIcon';

export type BookingInactiveProps = {
  missing: MissingActivation;
  onLater: () => void;
};

type Step = {
  key: string;
  icon: BookingIconName;
  label: string;
  pendingHint: string;
  done: boolean;
};

/**
 * Screen B: booking needs a verified email AND a phone (the provider calls on WhatsApp).
 * Links only to the existing fix pages; nothing is sent from here.
 */
export function BookingInactive({ missing, onLater }: BookingInactiveProps) {
  const steps: Step[] = [
    {
      key: 'email',
      icon: 'mail',
      label: 'تأكيد البريد الإلكتروني',
      pendingHint: 'افتح رابط التأكيد الذي أرسلناه إلى بريدك',
      done: !missing.email,
    },
    {
      key: 'phone',
      icon: 'phone',
      label: 'إضافة رقم الهاتف',
      pendingHint: 'يحتاجه المقدّم للتواصل معك عبر واتساب',
      done: !missing.phone,
    },
  ];
  const doneCount = steps.filter((step) => step.done).length;
  const fix = missing.email
    ? { to: ROUTES.checkEmail, icon: 'mail' as const, label: 'تأكيد بريدي الإلكتروني' }
    : { to: ROUTES.addPhone, icon: 'phone' as const, label: 'إضافة رقم هاتفي' };

  return (
    <>
      <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto overscroll-contain px-4 py-6 sm:px-6 sm:pt-7">
        <div role="alert" className="flex flex-col items-center gap-2.5 text-center">
          <span className="flex size-[76px] -rotate-6 items-center justify-center rounded-3xl bg-warning-muted text-warning">
            <BookingIcon name="lock" strokeWidth={1.7} className="size-9 rotate-6" />
          </span>
          <h3 className="mt-1.5 text-xl font-extrabold sm:text-[22px]">
            {doneCount === steps.length - 1
              ? 'خطوة واحدة وتصبح جاهزاً للحجز'
              : 'فعّل حسابك لتتمكن من الحجز'}
          </h3>
          <p className="max-w-[460px] text-[15px] leading-[1.9] text-foreground/85">
            الحجز متاح للأعضاء الذين أكّدوا بريدهم وأضافوا رقم هاتف، لأن المقدّم يتواصل معك عبر واتساب
            بعد القبول.
          </p>
        </div>

        <section
          aria-labelledby="booking-activation-title"
          className="flex flex-col gap-4 rounded-[20px] border border-border p-4 sm:px-5"
        >
          <div className="flex items-center gap-3">
            <h4 id="booking-activation-title" className="flex-1 text-[15px] font-bold">
              تفعيل الحساب
            </h4>
            <span className="text-[13px] text-muted-foreground">
              <bdi className="font-latin">{doneCount}</bdi> من{' '}
              <bdi className="font-latin">{steps.length}</bdi> مكتملة
            </span>
          </div>
          <div
            role="progressbar"
            aria-label="تقدّم تفعيل الحساب"
            aria-valuemin={0}
            aria-valuemax={steps.length}
            aria-valuenow={doneCount}
            className="flex h-1.5 gap-1 overflow-hidden rounded-full"
          >
            {steps.map((step) => (
              <span
                key={step.key}
                className={cn('flex-1', step.done ? 'bg-success' : 'bg-border-subtle')}
              />
            ))}
          </div>
          <ol className="flex flex-col gap-2.5">
            {steps.map((step) => (
              <li
                key={step.key}
                className={cn(
                  'flex items-center gap-3 rounded-2xl px-3.5 py-3',
                  step.done ? 'bg-muted' : 'bg-warning-muted',
                )}
              >
                <span
                  className={cn(
                    'flex size-9 shrink-0 items-center justify-center rounded-xl',
                    step.done ? 'bg-success text-success-foreground' : 'bg-surface text-warning',
                  )}
                >
                  <BookingIcon
                    name={step.done ? 'check' : step.icon}
                    strokeWidth={step.done ? 2.6 : 1.8}
                    className="size-[18px]"
                  />
                </span>
                <div className="flex min-w-0 flex-1 flex-col">
                  <b className={cn('text-[15px]', step.done && 'text-muted-foreground')}>
                    {step.label}
                  </b>
                  <span
                    className={cn('text-xs', step.done ? 'text-muted-foreground' : 'text-warning')}
                  >
                    {step.done ? 'تمّت' : step.pendingHint}
                  </span>
                </div>
                {!step.done && (
                  <StatusBadge variant="action" icon="required">
                    مطلوب
                  </StatusBadge>
                )}
              </li>
            ))}
          </ol>
          <p className="text-[13px] text-muted-foreground">
            بعد التفعيل تحصل على نقاطك الترحيبية، ثم ارجع إلى هذه الخدمة واحجزها.
          </p>
        </section>
      </div>

      <footer className="flex shrink-0 flex-col-reverse gap-2 border-t border-border-subtle bg-surface px-4 pt-3 pb-5 sm:flex-row sm:gap-3 sm:px-6 sm:py-4">
        <button type="button" onClick={onLater} className={secondaryActionClass}>
          لاحقاً
        </button>
        <Link to={fix.to} className={cn(primaryActionClass, 'sm:flex-1')}>
          <BookingIcon name={fix.icon} />
          {fix.label}
        </Link>
      </footer>
    </>
  );
}
