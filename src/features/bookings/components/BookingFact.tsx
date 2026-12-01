import type { ReactNode } from 'react';

export type BookingFactProps = { label: string; children: ReactNode };

/** One label/value box in the booking details grid (inside a `<dl>`). */
export function BookingFact({ label, children }: BookingFactProps) {
  return (
    <div className="rounded-xl border border-border p-3">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-1 font-semibold">{children}</dd>
    </div>
  );
}
