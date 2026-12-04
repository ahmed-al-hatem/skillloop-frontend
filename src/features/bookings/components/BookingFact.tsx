import type { ReactNode } from 'react';

export type BookingFactProps = { label: string; children: ReactNode };

/** One label/value box in the booking details grid (inside a `<dl>`). */
export function BookingFact({ label, children }: BookingFactProps) {
  return (
    <div className="rounded-lg bg-results-band px-3 py-2.5">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 font-semibold">{children}</dd>
    </div>
  );
}
