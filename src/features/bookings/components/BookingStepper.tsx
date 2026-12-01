import { BookingIcon } from './BookingIcon';

/** «التفاصيل ✓ — ② التأكيد»: the booking is the second and last step after the details. */
export function BookingStepper() {
  return (
    <ol aria-label="خطوات الحجز" className="flex items-center gap-2 text-[13px]">
      <li className="inline-flex items-center gap-1.5 text-muted-foreground">
        <span className="flex size-[22px] items-center justify-center rounded-full bg-success text-success-foreground">
          <BookingIcon name="check" strokeWidth={3.2} className="size-3" />
        </span>
        التفاصيل
        <span className="sr-only">(مكتملة)</span>
      </li>
      <li aria-hidden="true" className="h-0.5 w-7 rounded-full bg-primary/35" />
      <li aria-current="step" className="inline-flex items-center gap-1.5 font-bold text-primary">
        <span className="flex size-[22px] items-center justify-center rounded-full bg-primary font-latin text-xs text-primary-foreground">
          2
        </span>
        التأكيد
      </li>
    </ol>
  );
}
