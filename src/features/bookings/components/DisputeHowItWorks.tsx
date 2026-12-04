import type { BookingIconName } from '../lib/bookingIcons';
import { BookingIcon } from './BookingIcon';

const STEPS: { icon: BookingIconName; label: string; note: string }[] = [
  { icon: 'message', label: 'تشرح المشكلة', note: 'وترفق ما يدعمها' },
  { icon: 'reply', label: 'يرد مقدّم الخدمة', note: 'مرة واحدة فقط' },
  { icon: 'scale', label: 'يقرر فريق المنصة', note: 'والنقاط محجوزة حتى القرار' },
];

/** The three steps of a dispute, shown before the receiver opens one. */
export function DisputeHowItWorks() {
  return (
    <ol
      aria-label="كيف يسير النزاع"
      className="grid grid-cols-3 rounded-xl bg-results-band px-2 pt-4 pb-3"
    >
      {STEPS.map((step, i) => (
        <li key={step.label} className="relative flex flex-col items-center gap-2 px-1 text-center">
          {i < STEPS.length - 1 && (
            <span
              aria-hidden="true"
              className="absolute start-1/2 top-4 h-0.5 w-full bg-primary/30"
            />
          )}
          <span className="relative grid size-8 place-items-center rounded-full bg-primary text-primary-foreground ring-4 ring-results-band">
            <BookingIcon name={step.icon} className="size-4" />
          </span>
          <span className="flex flex-col gap-0.5">
            <span className="text-xs font-semibold sm:text-sm">{step.label}</span>
            <span className="text-[11px]/4 text-muted-foreground sm:text-xs">{step.note}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}
